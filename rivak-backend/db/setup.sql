-- One-time local setup. Run as the postgres superuser, passing the app password
-- from your environment so it never lands in a file:
--
--   $env:PGPASSWORD = "<postgres superuser password>"
--   & "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -v apppw="$env:RIVAK_DB_PASSWORD" -f db/setup.sql
--
CREATE ROLE rivak_app LOGIN PASSWORD :'apppw';
CREATE DATABASE rivak OWNER rivak_app;
