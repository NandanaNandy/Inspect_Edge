package com.inspectedge.InspectEdge.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.inspectedge.InspectEdge.dto.DamageReportDTO;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.file.*;
import java.util.*;

@Service
@Slf4j
public class DamageDetectionService {

    @Value("${app.damage-detection.url}")
    private String damageDetectionUrl;

    @Value("${app.image.upload-dir}")
    private String uploadDir;

    private final ObjectMapper objectMapper = new ObjectMapper();

    public DamageReportDTO analyzeImages(String containerNumber,
            MultipartFile front, MultipartFile back,
            MultipartFile left, MultipartFile right) {

        log.info("Analyzing images for: {}", containerNumber);
        String folder = uploadDir + containerNumber + "/";
        try { Files.createDirectories(Paths.get(folder)); }
        catch (IOException e) { log.error("Folder error: {}", e.getMessage()); }

        Map<String, MultipartFile> sides = new LinkedHashMap<>();
        sides.put("FRONT", front); sides.put("BACK", back);
        sides.put("LEFT",  left);  sides.put("RIGHT", right);

        List<DamageReportDTO.SideDamage> reports = new ArrayList<>();
        String overall = "UNDAMAGED";
        double totalConf = 0.0;

        for (Map.Entry<String, MultipartFile> entry : sides.entrySet()) {
            String side = entry.getKey();
            MultipartFile file = entry.getValue();
            if (file == null || file.isEmpty()) { reports.add(fallback(side)); continue; }

            String path = folder + side.toLowerCase() + "_" + file.getOriginalFilename();
            try { file.transferTo(new File(path)); }
            catch (IOException e) { reports.add(fallback(side)); continue; }

            DamageReportDTO.SideDamage result = callPython(path, side);
            reports.add(result);
            totalConf += result.getConfidence();

            if ("MAJOR_DAMAGE".equals(result.getDamageType())) overall = "MAJOR_DAMAGE";
            else if ("MINOR_DAMAGE".equals(result.getDamageType()) && !"MAJOR_DAMAGE".equals(overall))
                overall = "MINOR_DAMAGE";
        }

        double avg = reports.isEmpty() ? 0.0 : totalConf / reports.size();
        return DamageReportDTO.builder().containerNumber(containerNumber)
                .overallStatus(overall).confidenceScore(avg).sideReports(reports)
                .clearedForEntry(!"MAJOR_DAMAGE".equals(overall)).build();
    }

    private DamageReportDTO.SideDamage callPython(String imagePath, String side) {
        try {
            URL url = new URL(damageDetectionUrl);
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            conn.setRequestMethod("POST");
            conn.setDoOutput(true);
            conn.setConnectTimeout(5000);
            conn.setReadTimeout(30000);
            String boundary = "Boundary" + System.currentTimeMillis();
            conn.setRequestProperty("Content-Type", "multipart/form-data; boundary=" + boundary);

            try (OutputStream os = conn.getOutputStream();
                 PrintWriter w = new PrintWriter(new OutputStreamWriter(os, "UTF-8"), true)) {
                w.append("--").append(boundary).append("\r\n");
                w.append("Content-Disposition: form-data; name=\"side\"\r\n\r\n");
                w.append(side).append("\r\n").flush();
                File f = new File(imagePath);
                w.append("--").append(boundary).append("\r\n");
                w.append("Content-Disposition: form-data; name=\"file\"; filename=\"")
                 .append(f.getName()).append("\"\r\n");
                w.append("Content-Type: image/jpeg\r\n\r\n").flush();
                Files.copy(f.toPath(), os); os.flush();
                w.append("\r\n--").append(boundary).append("--\r\n").flush();
            }

            if (conn.getResponseCode() == 200) {
                try (InputStream is = conn.getInputStream()) {
                    Map<String, Object> r = objectMapper.readValue(is, new TypeReference<Map<String, Object>>() {});
                    return DamageReportDTO.SideDamage.builder().side(side)
                            .damageType((String) r.getOrDefault("damage_type", "NONE"))
                            .confidence(((Number) r.getOrDefault("confidence", 0.0)).doubleValue())
                            .description((String) r.getOrDefault("description", "")).build();
                }
            }
        } catch (Exception e) { log.warn("Python service unavailable for {}: {}", side, e.getMessage()); }
        return fallback(side);
    }

    private DamageReportDTO.SideDamage fallback(String side) {
        return DamageReportDTO.SideDamage.builder().side(side).damageType("NONE")
                .confidence(0.0).description("AI unavailable — manual check required").build();
    }
}
