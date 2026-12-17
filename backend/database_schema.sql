\restrict grZVmpdoYJGZViXz5AcdQqvsRSkZvi0AtTmoOSbGGK7O6cbg7X9oNEiR8wB9ORB
SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_table_access_method = heap;


CREATE TABLE public.alerts (
    alert_id integer NOT NULL,
    result_id integer NOT NULL,
    severity character varying(20) NOT NULL,
    message text NOT NULL,
    status character varying(30) NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);



CREATE SEQUENCE public.alerts_alert_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public.alerts_alert_id_seq OWNED BY public.alerts.alert_id;



CREATE TABLE public.fraud_results (
    result_id integer NOT NULL,
    transaction_id integer NOT NULL,
    prediction character varying(30) NOT NULL,
    risk_score numeric(5,4) NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);




CREATE SEQUENCE public.fraud_results_result_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;




ALTER SEQUENCE public.fraud_results_result_id_seq OWNED BY public.fraud_results.result_id;




CREATE TABLE public.reports (
    report_id integer NOT NULL,
    period character varying(100),
    summary text,
    created_by integer,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    period_days integer,
    start_date timestamp without time zone,
    end_date timestamp without time zone,
    total_transactions integer,
    fraudulent_transactions integer,
    legitimate_transactions integer,
    average_risk double precision,
    total_amount numeric,
    report_scope character varying(10) DEFAULT 'legacy'::character varying NOT NULL,
    CONSTRAINT reports_report_scope_check CHECK (((report_scope)::text = ANY ((ARRAY['global'::character varying, 'personal'::character varying, 'legacy'::character varying])::text[])))
);



CREATE SEQUENCE public.reports_report_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public.reports_report_id_seq OWNED BY public.reports.report_id;



CREATE TABLE public.transactions (
    transaction_id integer NOT NULL,
    user_id integer,
    amount numeric(15,2) NOT NULL,
    transaction_time timestamp without time zone NOT NULL,
    transformed_features jsonb,
    status character varying(30) NOT NULL
);



CREATE SEQUENCE public.transactions_transaction_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public.transactions_transaction_id_seq OWNED BY public.transactions.transaction_id;


CREATE TABLE public.users (
    user_id integer NOT NULL,
    name character varying(100) NOT NULL,
    email character varying(150) NOT NULL,
    password_hash text NOT NULL,
    role character varying(30) NOT NULL,
    token_version integer DEFAULT 0 NOT NULL
);




CREATE SEQUENCE public.users_user_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;




ALTER SEQUENCE public.users_user_id_seq OWNED BY public.users.user_id;




ALTER TABLE ONLY public.alerts ALTER COLUMN alert_id SET DEFAULT nextval('public.alerts_alert_id_seq'::regclass);




ALTER TABLE ONLY public.fraud_results ALTER COLUMN result_id SET DEFAULT nextval('public.fraud_results_result_id_seq'::regclass);




ALTER TABLE ONLY public.reports ALTER COLUMN report_id SET DEFAULT nextval('public.reports_report_id_seq'::regclass);




ALTER TABLE ONLY public.transactions ALTER COLUMN transaction_id SET DEFAULT nextval('public.transactions_transaction_id_seq'::regclass);



ALTER TABLE ONLY public.users ALTER COLUMN user_id SET DEFAULT nextval('public.users_user_id_seq'::regclass);



ALTER TABLE ONLY public.alerts
    ADD CONSTRAINT alerts_pkey PRIMARY KEY (alert_id);




ALTER TABLE ONLY public.fraud_results
    ADD CONSTRAINT fraud_results_pkey PRIMARY KEY (result_id);




ALTER TABLE ONLY public.reports
    ADD CONSTRAINT reports_pkey PRIMARY KEY (report_id);



ALTER TABLE ONLY public.transactions
    ADD CONSTRAINT transactions_pkey PRIMARY KEY (transaction_id);




ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);




ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (user_id);




ALTER TABLE ONLY public.alerts
    ADD CONSTRAINT alerts_result_id_fkey FOREIGN KEY (result_id) REFERENCES public.fraud_results(result_id);




ALTER TABLE ONLY public.fraud_results
    ADD CONSTRAINT fraud_results_transaction_id_fkey FOREIGN KEY (transaction_id) REFERENCES public.transactions(transaction_id);



ALTER TABLE ONLY public.reports
    ADD CONSTRAINT reports_creator_fkey FOREIGN KEY (created_by) REFERENCES public.users(user_id);



ALTER TABLE ONLY public.transactions
    ADD CONSTRAINT transactions_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(user_id);


CREATE TABLE IF NOT EXISTS public.password_reset_tokens (
    reset_id BIGSERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL
        REFERENCES public.users(user_id)
        ON DELETE CASCADE,
    token_hash TEXT NOT NULL UNIQUE,
    created_at TIMESTAMPTZ NOT NULL
        DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMPTZ NOT NULL,
    used_at TIMESTAMPTZ,
    CHECK (expires_at > created_at)
);

CREATE INDEX IF NOT EXISTS idx_password_reset_user_id
ON public.password_reset_tokens(user_id);


CREATE TABLE IF NOT EXISTS public.password_reset_rate_limits (
    scope VARCHAR(30) NOT NULL,
    identifier_hash TEXT NOT NULL,
    request_count INTEGER NOT NULL DEFAULT 1,
    window_started_at TIMESTAMPTZ NOT NULL
        DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (scope, identifier_hash),
    CHECK (request_count > 0),
    CHECK (
        scope IN (
            'forgot_email',
            'forgot_ip',
            'reset_ip'
        )
    )
);

CREATE INDEX IF NOT EXISTS idx_reset_rate_limits_window
ON public.password_reset_rate_limits(window_started_at);

\unrestrict grZVmpdoYJGZViXz5AcdQqvsRSkZvi0AtTmoOSbGGK7O6cbg7X9oNEiR8wB9ORB

