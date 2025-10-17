-- Run this to insert a sample quiz and questions
BEGIN TRANSACTION;
INSERT INTO quizzes (id, title, subject, duration_minutes) VALUES ('quiz-sample-1', 'Sample A/L Physics Test', 'Physics', 30);

INSERT INTO questions (id, quiz_id, body, choice_a, choice_b, choice_c, choice_d, correct_choice, explanation)
VALUES ('q1', 'What is the unit of electric charge?', 'Coulomb', 'Newton', 'Watt', 'Tesla', 'choice_a', 'The SI unit is Coulomb (C).');

INSERT INTO questions (id, quiz_id, body, choice_a, choice_b, choice_c, choice_d, correct_choice, explanation)
VALUES ('q2', 'Which of the following is a vector quantity?', 'Speed', 'Mass', 'Displacement', 'Temperature', 'choice_c', 'Displacement has magnitude and direction.');

COMMIT;