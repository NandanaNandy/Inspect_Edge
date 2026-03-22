package com.inspectedge.InspectEdge.controller;

import com.inspectedge.InspectEdge.model.Container;
import com.inspectedge.InspectEdge.repository.ContainerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController @RequestMapping("/api/containers")
@RequiredArgsConstructor @CrossOrigin(origins = "*")
public class ContainerController {
    private final ContainerRepository repo;

    @GetMapping public ResponseEntity<List<Container>> all() { return ResponseEntity.ok(repo.findAll()); }

    @GetMapping("/{id}") public ResponseEntity<?> byId(@PathVariable Long id) {
        return repo.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/number/{n}") public ResponseEntity<?> byNumber(@PathVariable String n) {
        return repo.findByContainerNumber(n).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/status/{s}") public ResponseEntity<List<Container>> byStatus(@PathVariable String s) {
        return ResponseEntity.ok(repo.findByStatus(s.toUpperCase()));
    }

    @PutMapping("/{id}/checkout") public ResponseEntity<?> checkout(@PathVariable Long id) {
        return repo.findById(id).map(c -> {
            c.setStatus("GATE_OUT"); repo.save(c);
            return ResponseEntity.ok(Map.of("success",true,"message","Container "+c.getContainerNumber()+" checked out."));
        }).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/stats") public ResponseEntity<?> stats() {
        Map<String,Object> m = new HashMap<>();
        m.put("containersInYard", repo.findByStatus("IN_YARD").size());
        m.put("containersAtGate", repo.findByStatus("GATE_IN").size());
        m.put("containersExited", repo.findByStatus("GATE_OUT").size());
        m.put("majorDamageHeld",  repo.findAll().stream().filter(c->"MAJOR_DAMAGE".equals(c.getDamageStatus())).count());
        m.put("totalContainers",  repo.count());
        return ResponseEntity.ok(m);
    }
}
