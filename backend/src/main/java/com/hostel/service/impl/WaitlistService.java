package com.hostel.service.impl;

import com.hostel.entity.Waitlist;
import com.hostel.exception.ResourceNotFoundException;
import com.hostel.repository.WaitlistRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class WaitlistService {

    private final WaitlistRepository waitlistRepository;

    public List<Waitlist> getAllWaiting() {
        return waitlistRepository.findByStatusOrderByCreatedAtAsc(Waitlist.WaitlistStatus.WAITING);
    }

    public Map<String, Object> getMyWaitlistStatus(Long studentId) {
        Waitlist entry = waitlistRepository.findByStudentIdAndStatus(studentId, Waitlist.WaitlistStatus.WAITING)
                .orElseThrow(() -> new ResourceNotFoundException("Not on waitlist"));

        Long position = waitlistRepository.findPositionInWaitlist(studentId);
        Map<String, Object> result = new HashMap<>();
        result.put("position", position != null ? position + 1 : 1);
        result.put("status", entry.getStatus());
        result.put("appliedAt", entry.getCreatedAt());
        result.put("priorityScore", entry.getPriorityScore());
        result.put("preferredRoomType", entry.getPreferredRoomType());
        return result;
    }

    @Transactional
    public void removeFromWaitlist(Long studentId) {
        Waitlist entry = waitlistRepository.findByStudentIdAndStatus(studentId, Waitlist.WaitlistStatus.WAITING)
                .orElseThrow(() -> new ResourceNotFoundException("Not on waitlist"));
        entry.setStatus(Waitlist.WaitlistStatus.REMOVED);
        waitlistRepository.save(entry);
    }
}
