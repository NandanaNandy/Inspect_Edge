package com.inspectedge.InspectEdge.service;

import com.inspectedge.InspectEdge.dto.AllocationResultDTO;
import com.inspectedge.InspectEdge.model.Container;
import com.inspectedge.InspectEdge.model.YardSlot;
import com.inspectedge.InspectEdge.repository.YardSlotRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class YardAllocationService {

    private final YardSlotRepository yardSlotRepository;

    private static final List<String> BLOCKS = List.of("A", "B", "C", "D");
    private static final int MAX_ROWS = 10;
    private static final int MAX_BAYS = 6;
    private static final int MAX_TIERS = 3;

    @Transactional
    public AllocationResultDTO allocateSlot(Container incoming) {
        log.info("Allocating slot for: {}", incoming.getContainerNumber());

        // RULE 1: Find available slots
        List<YardSlot> available = findAvailableSlots();
        if (available.isEmpty()) {
            return AllocationResultDTO.builder().success(false)
                    .containerNumber(incoming.getContainerNumber())
                    .failureReason("Yard is full.").build();
        }

        // RULE 2: Filter by stacking weight
        List<YardSlot> weightOk = filterByStackingWeight(available, incoming);
        if (weightOk.isEmpty()) {
            return AllocationResultDTO.builder().success(false)
                    .containerNumber(incoming.getContainerNumber())
                    .failureReason("No slot meets stacking weight requirement for "
                            + incoming.getWeightTonnes() + " tonnes.").build();
        }

        // RULE 3: Best slot by exit time
        YardSlot best = chooseBestByExitTime(weightOk, incoming);
        best.setOccupied(true);
        best.setContainer(incoming);
        best.setCumulativeWeightAbove(best.getCumulativeWeightAbove() + incoming.getWeightTonnes());
        yardSlotRepository.save(best);

        String label = String.format("Block %s, Row %d, Bay %d, Tier %d",
                best.getBlock(), best.getRow(), best.getBay(), best.getTier());

        return AllocationResultDTO.builder().success(true)
                .containerNumber(incoming.getContainerNumber())
                .block(best.getBlock()).row(best.getRow())
                .bay(best.getBay()).tier(best.getTier())
                .positionLabel(label)
                .allocationReason("Selected based on weight compatibility and exit time optimization.")
                .build();
    }

    // RULE 1
    private List<YardSlot> findAvailableSlots() {
        List<YardSlot> empty = yardSlotRepository.findByOccupiedFalse();
        List<YardSlot> valid = new ArrayList<>();
        for (YardSlot slot : empty) {
            if (slot.getTier() == 1) {
                valid.add(slot);
            } else {
                yardSlotRepository.findByBlockAndRowAndBayAndTier(
                        slot.getBlock(), slot.getRow(), slot.getBay(), slot.getTier() - 1)
                        .ifPresent(below -> { if (below.getOccupied()) valid.add(slot); });
            }
        }
        log.debug("Rule 1: {} available slots", valid.size());
        return valid;
    }

    // RULE 2
    private List<YardSlot> filterByStackingWeight(List<YardSlot> slots, Container incoming) {
        List<YardSlot> ok = new ArrayList<>();
        for (YardSlot slot : slots) {
            if (slot.getTier() == 1) {
                ok.add(slot);
            } else {
                yardSlotRepository.findByBlockAndRowAndBayAndTier(
                        slot.getBlock(), slot.getRow(), slot.getBay(), slot.getTier() - 1)
                        .ifPresent(below -> {
                            if (below.getContainer() != null) {
                                double newW = below.getCumulativeWeightAbove() + incoming.getWeightTonnes();
                                if (newW <= below.getContainer().getStackingWeightLimit()) ok.add(slot);
                            }
                        });
            }
        }
        log.debug("Rule 2: {} weight-compatible slots", ok.size());
        return ok;
    }

    // RULE 3
    private YardSlot chooseBestByExitTime(List<YardSlot> slots, Container incoming) {
        List<YardSlot> ground = slots.stream().filter(s -> s.getTier() == 1).toList();
        List<YardSlot> stack  = slots.stream().filter(s -> s.getTier() > 1).toList();

        if (!stack.isEmpty() && incoming.getExpectedExitTime() != null) {
            for (YardSlot slot : stack) {
                LocalDateTime exitBelow = getExitTimeBelow(slot);
                if (exitBelow != null && incoming.getExpectedExitTime().isBefore(exitBelow)) {
                    log.debug("Rule 3: Stacking chosen — incoming exits before container below");
                    return slot;
                }
            }
        }

        List<YardSlot> sorted = new ArrayList<>(ground);
        sorted.sort(Comparator.comparing(YardSlot::getBlock)
                .thenComparing(YardSlot::getRow)
                .thenComparing(YardSlot::getBay));
        log.debug("Rule 3: Ground slot chosen");
        return sorted.get(0);
    }

    private LocalDateTime getExitTimeBelow(YardSlot slot) {
        return yardSlotRepository.findByBlockAndRowAndBayAndTier(
                slot.getBlock(), slot.getRow(), slot.getBay(), slot.getTier() - 1)
                .map(YardSlot::getContainer).map(Container::getExpectedExitTime).orElse(null);
    }

    @Transactional
    public void initializeYard() {
        if (yardSlotRepository.count() > 0) { log.info("Yard already initialized"); return; }
        List<YardSlot> slots = new ArrayList<>();
        for (String block : BLOCKS)
            for (int row = 1; row <= MAX_ROWS; row++)
                for (int bay = 1; bay <= MAX_BAYS; bay++)
                    for (int tier = 1; tier <= MAX_TIERS; tier++)
                        slots.add(YardSlot.builder().block(block).row(row).bay(bay).tier(tier)
                                .occupied(false).container(null).cumulativeWeightAbove(0.0).build());
        yardSlotRepository.saveAll(slots);
        log.info("Yard initialized: {} slots", slots.size());
    }
}
