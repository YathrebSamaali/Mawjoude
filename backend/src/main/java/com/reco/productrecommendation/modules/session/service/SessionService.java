package com.reco.productrecommendation.modules.session.service;

import com.reco.productrecommendation.exceptions.ResourceNotFoundException;
import com.reco.productrecommendation.modules.session.dto.SessionDTO;
import com.reco.productrecommendation.modules.session.entity.Session;
import com.reco.productrecommendation.modules.session.mapper.SessionMapper;
import com.reco.productrecommendation.modules.session.repository.SessionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * SessionService - Gestion des sessions utilisateur
 * Suivi des sessions de navigation pour l'analyse comportementale
 */
@Service
@Transactional
public class SessionService {

    @Autowired
    private SessionRepository sessionRepository;

    @Autowired
    private SessionMapper sessionMapper;

    /**
     * Crée une nouvelle session
     */
    public SessionDTO createSession(String sessionId, Long userId) {
        Session session = new Session();
        session.setSessionId(sessionId);
        session.setUserId(userId);
        session.setStartTime(LocalDateTime.now());
        session.setActive(true);

        Session savedSession = sessionRepository.save(session);
        return sessionMapper.toDTO(savedSession);
    }

    /**
     * Récupère une session par ID de session
     */
    public SessionDTO getSessionBySessionId(String sessionId) {
        Session session = sessionRepository.findBySessionId(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Session non trouvée avec l'ID: " + sessionId));
        return sessionMapper.toDTO(session);
    }

    /**
     * Récupère une session par ID de base de données
     */
    public SessionDTO getSessionById(Long id) {
        Session session = sessionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Session non trouvée avec l'ID: " + id));
        return sessionMapper.toDTO(session);
    }

    /**
     * Récupère les sessions actives d'un utilisateur
     */
    public List<SessionDTO> getActiveUserSessions(Long userId) {
        return sessionRepository.findByUser_IdAndActive(userId, true).stream()
                .map(sessionMapper::toDTO)
                .collect(Collectors.toList());
    }

    /**
     * Récupère toutes les sessions d'un utilisateur
     */
    public List<SessionDTO> getUserSessions(Long userId) {
        return sessionRepository.findByUser_Id(userId).stream()
                .map(sessionMapper::toDTO)
                .collect(Collectors.toList());
    }

    /**
     * Termine une session
     */
    public SessionDTO endSession(String sessionId) {
        Session session = sessionRepository.findBySessionId(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Session non trouvée avec l'ID: " + sessionId));

        session.setEndTime(LocalDateTime.now());
        session.setActive(false);
        Session updatedSession = sessionRepository.save(session);
        return sessionMapper.toDTO(updatedSession);
    }

    /**
     * Met à jour l'heure de la dernière activité
     */
    public SessionDTO updateLastActivity(String sessionId) {
        Session session = sessionRepository.findBySessionId(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Session non trouvée avec l'ID: " + sessionId));

        session.setLastActivityTime(LocalDateTime.now());
        Session updatedSession = sessionRepository.save(session);
        return sessionMapper.toDTO(updatedSession);
    }

    /**
     * Supprime une session
     */
    public void deleteSession(Long id) {
        Session session = sessionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Session non trouvée avec l'ID: " + id));
        sessionRepository.delete(session);
    }

    /**
     * Récupère la durée d'une session en secondes
     */
    public long getSessionDuration(String sessionId) {
        Optional<Session> sessionOpt = sessionRepository.findBySessionId(sessionId);
        
        if (sessionOpt.isEmpty()) {
            throw new ResourceNotFoundException("Session non trouvée avec l'ID: " + sessionId);
        }

        Session session = sessionOpt.get();
        LocalDateTime endTime = session.getEndTime() != null ? session.getEndTime() : LocalDateTime.now();
        
        return java.time.temporal.ChronoUnit.SECONDS.between(session.getStartTime(), endTime);
    }

    /**
     * Vérifie si une session est active
     */
    public boolean isSessionActive(String sessionId) {
        Optional<Session> sessionOpt = sessionRepository.findBySessionId(sessionId);
        return sessionOpt.map(Session::getActive).orElse(false);
    }

    /**
     * Termine toutes les sessions actives d'un utilisateur
     */
    public void terminateAllUserSessions(Long userId) {
        List<Session> activeSessions = sessionRepository.findByUser_IdAndActive(userId, true);
        
        for (Session session : activeSessions) {
            session.setEndTime(LocalDateTime.now());
            session.setActive(false);
            sessionRepository.save(session);
        }
    }

    /**
     * Récupère le nombre de sessions actives
     */
    public long getActiveSessions() {
        return sessionRepository.countByActive(true);
    }
}
