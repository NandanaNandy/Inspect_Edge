package com.inspectedge.InspectEdge.controller;

import com.inspectedge.InspectEdge.dto.ContainerDTO;
import com.inspectedge.InspectEdge.model.GateEntry;
import com.inspectedge.InspectEdge.service.GateService;
import com.inspectedge.InspectEdge.service.YardAllocationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.time.LocalDateTime;
import java.util.*;

@RestController @RequestMapping("/api/gate")
@RequiredArgsConstructor @Slf4j @CrossOrigin(origins = "*")
public class GateController {

    private final GateService gateService;
    private final YardAllocationService yardAllocationService;

    @GetMapping("/ping")
    public ResponseEntity<Map<String,String>> ping() {
        return ResponseEntity.ok(Map.of("status","Gate API running","port","9090"));
    }

    @PostMapping(value = "/checkin", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> checkIn(
            @RequestParam("containerNumber") String containerNumber,
            @RequestParam("size")            String size,
            @RequestParam("type")            String type,
            @RequestParam("weightTonnes")    Double weightTonnes,
            @RequestParam(value="stackingWeightLimit", defaultValue="192.0") Double swl,
            @RequestParam("expectedExitTime") String expectedExitTime,
            @RequestParam("frontImage")  MultipartFile front,
            @RequestParam("backImage")   MultipartFile back,
            @RequestParam("leftImage")   MultipartFile left,
            @RequestParam("rightImage")  MultipartFile right) {
        try {
            ContainerDTO dto = ContainerDTO.builder()
                    .containerNumber(containerNumber).size(size).type(type)
                    .weightTonnes(weightTonnes).stackingWeightLimit(swl)
                    .expectedExitTime(LocalDateTime.parse(expectedExitTime)).build();
            GateEntry result = gateService.processGateEntry(dto, front, back, left, right);
            Map<String,Object> resp = new HashMap<>();
            resp.put("success",         true);
            resp.put("gateResult",      result.getGateResult());
            resp.put("containerNumber", containerNumber);
            resp.put("damageStatus",    result.getContainer().getDamageStatus());
            resp.put("damageNotes",     result.getContainer().getDamageNotes() != null ? result.getContainer().getDamageNotes() : "None");
            resp.put("gateInTime",      result.getGateInTime().toString());
            if (result.getAllocatedSlot() != null) {
                resp.put("allocatedSlot", Map.of(
                    "block", result.getAllocatedSlot().getBlock(),
                    "row",   result.getAllocatedSlot().getRow(),
                    "bay",   result.getAllocatedSlot().getBay(),
                    "tier",  result.getAllocatedSlot().getTier()));
            } else {
                resp.put("allocatedSlot", "NOT_ALLOCATED");
            }
            return ResponseEntity.ok(resp);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success",false,"error",e.getMessage()));
        }
    }

    @GetMapping("/entries")
    public ResponseEntity<List<GateEntry>> allEntries() { return ResponseEntity.ok(gateService.getAllEntries()); }

    @GetMapping("/entries/cleared")
    public ResponseEntity<List<GateEntry>> cleared() { return ResponseEntity.ok(gateService.getClearedEntries()); }

    @PostMapping("/init-yard")
    public ResponseEntity<?> initYard() {
        yardAllocationService.initializeYard();
        return ResponseEntity.ok(Map.of("success",true,"message","Yard initialized: 720 slots"));
    }
}
