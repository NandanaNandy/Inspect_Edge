package com.inspectedge.InspectEdge.controller;

import com.inspectedge.InspectEdge.model.YardSlot;
import com.inspectedge.InspectEdge.repository.YardSlotRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController @RequestMapping("/api/yard")
@RequiredArgsConstructor @CrossOrigin(origins = "*")
public class YardController {
    private final YardSlotRepository repo;

    @GetMapping("/slots")           public ResponseEntity<List<YardSlot>> all()       { return ResponseEntity.ok(repo.findAll()); }
    @GetMapping("/slots/occupied")  public ResponseEntity<List<YardSlot>> occupied()  { return ResponseEntity.ok(repo.findByOccupiedTrue()); }
    @GetMapping("/slots/available") public ResponseEntity<List<YardSlot>> available() { return ResponseEntity.ok(repo.findByOccupiedFalse()); }
    @GetMapping("/block/{b}")       public ResponseEntity<List<YardSlot>> byBlock(@PathVariable String b) {
        return ResponseEntity.ok(repo.findByBlock(b.toUpperCase()));
    }

    @GetMapping("/stats") public ResponseEntity<?> stats() {
        int perBlock = 180;
        Map<String,Object> m = new HashMap<>();
        for (String block : List.of("A","B","C","D")) {
            long occ = repo.countByBlockAndOccupiedTrue(block);
            m.put("block"+block, Map.of("block",block,"occupied",occ,"total",perBlock,"available",perBlock-occ));
        }
        long totalOcc = repo.findByOccupiedTrue().size();
        long total    = repo.count();
        m.put("totalOccupied", totalOcc);
        m.put("totalSlots",    total);
        m.put("totalAvailable", total - totalOcc);
        return ResponseEntity.ok(m);
    }
}
