package mth.repository;

import java.util.List;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import mth.models.Task;

@Repository
public interface TaskRepository extends MongoRepository<Task, String> {

	List<Task> findByAssignedUserIgnoreCase(String assignedUser);
}
