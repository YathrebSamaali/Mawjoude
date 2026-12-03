package com.reco.productrecommendation.modules.admin.dispute.repository;

import com.reco.productrecommendation.modules.admin.dispute.entity.Dispute;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface DisputeRepository extends JpaRepository<Dispute, Long> {
}
