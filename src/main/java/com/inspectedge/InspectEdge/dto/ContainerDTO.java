package com.inspectedge.InspectEdge.dto;
import lombok.*;
import java.time.LocalDateTime;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class ContainerDTO {
    private Long id;
    private String containerNumber;
    private String size;
    private String type;
    private Double weightTonnes;
    private Double stackingWeightLimit;
    private LocalDateTime arrivalTime;
    private LocalDateTime expectedExitTime;
    private String status;
    private String damageStatus;
    private String damageNotes;
}
