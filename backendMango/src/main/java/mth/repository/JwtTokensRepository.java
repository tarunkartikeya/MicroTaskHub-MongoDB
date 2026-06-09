package mth.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import mth.models.JwtTokens;

@Repository
public interface JwtTokensRepository extends MongoRepository<JwtTokens, String> {
	JwtTokens findByToken(String token);
}
