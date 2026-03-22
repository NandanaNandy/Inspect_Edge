package com.inspectedge.InspectEdge.repository;

import com.inspectedge.InspectEdge.model.Container;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.*;

@Repository
public interface ContainerRepository extends JpaRepository<Container, Long> {
    Optional<Container> findByContainerNumber(String containerNumber);
    List<Container> findByStatus(String status);
    boolean existsByContainerNumber(String containerNumber);
}
