package com.inspectedge.InspectEdge.service;

import com.inspectedge.InspectEdge.dto.*;
import com.inspectedge.InspectEdge.model.*;
import com.inspectedge.InspectEdge.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import java.time.LocalDateTime;
import java.util.List;

@Service @RequiredArgsConstructor @Slf4j
public class GateService {

    private final ContainerRepository containerRepository;
    private final GateEntryRepository gateEntryRepository;
    private final YardSlotRepository yardSlotRepository;
    private final DamageDetectionService damageDetectionService;
    private final YardAllocationService yardAllocationService;

    @Transactional
    public GateEntry processGateEntry(ContainerDTO dto,
            MultipartFile front, MultipartFile back,
            MultipartFile left, MultipartFile right) {

        if (containerRepository.existsByContainerNumber(dto.getContainerNumber()))
            throw new RuntimeException("Container " + dto.getContainerNumber() + " already exists.");

        Container container = containerRepository.save(Container.builder()
                .containerNumber(dto.getContainerNumber())
                .size(dto.getSize()).type(dto.getType())
                .weightTonnes(dto.getWeightTonnes())
                .stackingWeightLimit(dto.getStackingWeightLimit() != null ? dto.getStackingWeightLimit() : 192.0)
                .arrivalTime(LocalDateTime.now())
                .expectedExitTime(dto.getExpectedExitTime())
                .status("GATE_IN").damageStatus("PENDING").build());

        DamageReportDTO damage = damageDetectionService.analyzeImages(
                container.getContainerNumber(), front, back, left, right);

        container.setDamageStatus(damage.getOverallStatus());
        container.setDamageNotes(buildNotes(damage));
        container = containerRepository.save(container);

        boolean cleared = !"MAJOR_DAMAGE".equals(damage.getOverallStatus());
        String gateResult = cleared ? "CLEARED" : "HELD_FOR_INSPECTION";

        YardSlot slot = null;
        if (cleared) {
            container.setStatus("IN_YARD");
            container = containerRepository.save(container);
            AllocationResultDTO alloc = yardAllocationService.allocateSlot(container);
            if (alloc.isSuccess())
                slot = yardSlotRepository.findByBlockAndRowAndBayAndTier(
                        alloc.getBlock(), alloc.getRow(), alloc.getBay(), alloc.getTier()).orElse(null);
        }

        return gateEntryRepository.save(GateEntry.builder()
                .container(container).gateInTime(LocalDateTime.now())
                .gateResult(gateResult).damageCheckPassed(cleared)
                .allocatedSlot(slot).remarks(damage.getOverallStatus()).build());
    }

    public List<GateEntry> getAllEntries() { return gateEntryRepository.findAll(); }
    public List<GateEntry> getClearedEntries() {
        return gateEntryRepository.findByGateResultOrderByGateInTimeDesc("CLEARED");
    }

    private String buildNotes(DamageReportDTO r) {
        if (r.getSideReports() == null) return "No damage detected.";
        StringBuilder sb = new StringBuilder();
        r.getSideReports().stream().filter(s -> !"NONE".equals(s.getDamageType()))
                .forEach(s -> sb.append(s.getSide()).append(": ").append(s.getDamageType())
                        .append(" (").append(String.format("%.0f%%", s.getConfidence()*100)).append(") | "));
        return sb.length() > 0 ? sb.toString() : "No damage detected.";
    }
}
