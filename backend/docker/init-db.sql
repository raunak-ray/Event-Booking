SELECT 'CREATE DATABASE ticketry'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'ticketry')\gexec

SELECT 'CREATE DATABASE ticketry_test'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'ticketry_test')\gexec
