package com.inspectedge.InspectEdge.dto;
import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class AllocationResultDTO {
    private boolean success;
    private String containerNumber;
    private String block;
    private Integer row;
    private Integer bay;
    private Integer tier;
    private String positionLabel;
    private String allocationReason;
    private String failureReason;
}
