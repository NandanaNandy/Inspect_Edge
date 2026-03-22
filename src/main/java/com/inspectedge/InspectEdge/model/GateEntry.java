package com.inspectedge.InspectEdge.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "gate_entries")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class GateEntry {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "container_id", nullable = false)
    private Container container;

    private String processedBy;
    private LocalDateTime gateInTime;

    @Column(nullable = false)
    private String gateResult;

    private Boolean damageCheckPassed;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "yard_slot_id")
    private YardSlot allocatedSlot;

    @Column(length = 500)
    private String remarks;
}
