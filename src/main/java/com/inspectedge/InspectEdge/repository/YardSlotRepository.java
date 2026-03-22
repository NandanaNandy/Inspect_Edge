package com.inspectedge.InspectEdge.repository;

import com.inspectedge.InspectEdge.model.YardSlot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.*;

@Repository
public interface YardSlotRepository extends JpaRepository<YardSlot, Long> {
    List<YardSlot> findByOccupiedFalse();
    List<YardSlot> findByOccupiedTrue();
    List<YardSlot> findByBlock(String block);
    Optional<YardSlot> findByBlockAndRowAndBayAndTier(String block, Integer row, Integer bay, Integer tier);
    List<YardSlot> findByBlockAndRowAndBayOrderByTierAsc(String block, Integer row, Integer bay);
    long countByBlockAndOccupiedTrue(String block);
}
