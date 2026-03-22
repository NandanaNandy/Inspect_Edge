package com.inspectedge.InspectEdge.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "yard_slots")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class YardSlot {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false) private String block;
    @Column(nullable = false) private Integer row;
    @Column(nullable = false) private Integer bay;
    @Column(nullable = false) private Integer tier;
    @Column(nullable = false) private Boolean occupied;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "container_id")
    private Container container;

    @Column(nullable = false)
    private Double cumulativeWeightAbove;
}
