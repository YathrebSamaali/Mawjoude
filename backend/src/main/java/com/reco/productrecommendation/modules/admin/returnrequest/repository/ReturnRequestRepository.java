package com.reco.productrecommendation.modules.admin.returnrequest.repository;

import com.reco.productrecommendation.modules.admin.returnrequest.entity.ReturnRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ReturnRequestRepository extends JpaRepository<ReturnRequest, Long> {
}
