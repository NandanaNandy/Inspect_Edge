package com.inspectedge.InspectEdge.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "containers")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Container {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String containerNumber;

    @Column(nullable = false)
    private String size; // 20ft, 40ft

    @Column(nullable = false)
    private String type; // IMPORT, EXPORT

    @Column(nullable = false)
    private Double weightTonnes;

    @Column(nullable = false)
    private Double stackingWeightLimit;

    private LocalDateTime arrivalTime;
    private LocalDateTime expectedExitTime;

    @Column(nullable = false)
    private String status; // GATE_IN, IN_YARD, GATE_OUT

    private String damageStatus; // UNDAMAGED, MINOR_DAMAGE, MAJOR_DAMAGE

    @Column(length = 1000)
    private String imagePaths;

    @Column(length = 500)
    private String damageNotes;
}
