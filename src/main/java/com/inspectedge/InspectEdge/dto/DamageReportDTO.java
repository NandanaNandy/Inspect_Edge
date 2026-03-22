package com.inspectedge.InspectEdge.dto;
import lombok.*;
import java.util.List;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class DamageReportDTO {
    private String containerNumber;
    private String overallStatus;
    private Double confidenceScore;
    private List<SideDamage> sideReports;
    private boolean clearedForEntry;

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class SideDamage {
        private String side;
        private String damageType;
        private Double confidence;
        private String description;
    }
}
