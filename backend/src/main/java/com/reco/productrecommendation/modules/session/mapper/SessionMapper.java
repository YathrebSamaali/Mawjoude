package com.reco.productrecommendation.modules.session.mapper;

import com.reco.productrecommendation.modules.session.dto.SessionDTO;
import com.reco.productrecommendation.modules.session.entity.Session;

import org.springframework.stereotype.Component;

/**
 * Mapper pour convertir entre Session Entity et SessionDTO
 * Respecte l'architecture propre : Controller → DTO → Mapper → Service → Entity → Repository
 */
@Component
public class SessionMapper {

    /**
     * Convertit une Entity Session en DTO SessionDTO
     * @param session Entity Session
     * @return SessionDTO
     */
    public SessionDTO toDTO(Session session) {
        if (session == null) {
            return null;
        }
        
        return new SessionDTO(
            session.getId(),
            session.getUser() != null ? session.getUser().getId() : null,
            session.getSessionId(),
            session.getLastActivity(),
            session.getIpAddress(),
            session.getUserAgent(),
            session.getDeviceType(),
            session.getCreatedAt()
        );
    }

    /**
     * Convertit un DTO SessionDTO en Entity Session
     * Note: N'inclut pas l'entité User pour éviter les dépendances circulaires
     * Le service se chargera de le configurer
     * @param dto SessionDTO
     * @return Session Entity
     */
    public Session toEntity(SessionDTO dto) {
        if (dto == null) {
            return null;
        }
        
        Session session = new Session();
        session.setId(dto.id());
        session.setSessionId(dto.sessionId());
        session.setLastActivity(dto.lastActivity());
        session.setIpAddress(dto.ipAddress());
        session.setUserAgent(dto.userAgent());
        session.setDeviceType(dto.deviceType());
        
        return session;
    }

}
