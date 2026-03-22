package com.inspectedge.InspectEdge.repository;

import com.inspectedge.InspectEdge.model.GateEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.*;

@Repository
public interface GateEntryRepository extends JpaRepository<GateEntry, Long> {
    Optional<GateEntry> findByContainerId(Long containerId);
    List<GateEntry> findByGateResult(String gateResult);
    List<GateEntry> findByGateResultOrderByGateInTimeDesc(String gateResult);
}
