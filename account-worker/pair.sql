SELECT u.id,v.id FROM user_entity u JOIN realm r ON r.id=u.realm_id
JOIN federated_identity f ON f.user_id=u.id AND f.realm_id=r.id
JOIN user_entity v ON v.id=f.federated_user_id JOIN realm a ON a.id=v.realm_id
WHERE r.name='auth-relnets' AND u.username='ricardo' AND f.identity_provider='aeris'
AND a.name='aeris' AND u.enabled AND v.enabled;
