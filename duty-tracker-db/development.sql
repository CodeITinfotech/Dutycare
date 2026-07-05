-- Schema
--
-- PostgreSQL database dump
--

-- Dumped from database version 17.10 (9f6157c)
-- Dumped by pg_dump version 17.10 (9f6157c)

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

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: account; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.account (
    id text NOT NULL,
    "accountId" text NOT NULL,
    "providerId" text NOT NULL,
    "userId" text NOT NULL,
    "accessToken" text,
    "refreshToken" text,
    "idToken" text,
    "accessTokenExpiresAt" timestamp with time zone,
    "refreshTokenExpiresAt" timestamp with time zone,
    scope text,
    password text,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.account OWNER TO neondb_owner;

--
-- Name: auth_accounts; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.auth_accounts (
    id integer NOT NULL,
    "userId" integer NOT NULL,
    type character varying(255) NOT NULL,
    provider character varying(255) NOT NULL,
    "providerAccountId" character varying(255) NOT NULL,
    refresh_token text,
    access_token text,
    expires_at bigint,
    id_token text,
    scope text,
    session_state text,
    token_type text,
    password text
);


ALTER TABLE public.auth_accounts OWNER TO neondb_owner;

--
-- Name: auth_accounts_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.auth_accounts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.auth_accounts_id_seq OWNER TO neondb_owner;

--
-- Name: auth_accounts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.auth_accounts_id_seq OWNED BY public.auth_accounts.id;


--
-- Name: auth_sessions; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.auth_sessions (
    id integer NOT NULL,
    "userId" integer NOT NULL,
    expires timestamp with time zone NOT NULL,
    "sessionToken" character varying(255) NOT NULL
);


ALTER TABLE public.auth_sessions OWNER TO neondb_owner;

--
-- Name: auth_sessions_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.auth_sessions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.auth_sessions_id_seq OWNER TO neondb_owner;

--
-- Name: auth_sessions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.auth_sessions_id_seq OWNED BY public.auth_sessions.id;


--
-- Name: auth_users; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.auth_users (
    id integer NOT NULL,
    name character varying(255),
    email character varying(255),
    "emailVerified" timestamp with time zone,
    image text
);


ALTER TABLE public.auth_users OWNER TO neondb_owner;

--
-- Name: auth_users_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.auth_users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.auth_users_id_seq OWNER TO neondb_owner;

--
-- Name: auth_users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.auth_users_id_seq OWNED BY public.auth_users.id;


--
-- Name: auth_verification_token; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.auth_verification_token (
    identifier text NOT NULL,
    expires timestamp with time zone NOT NULL,
    token text NOT NULL
);


ALTER TABLE public.auth_verification_token OWNER TO neondb_owner;

--
-- Name: doctors; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.doctors (
    id integer NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    role text DEFAULT 'doctor'::text NOT NULL,
    specialization text,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.doctors OWNER TO neondb_owner;

--
-- Name: doctors_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.doctors_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.doctors_id_seq OWNER TO neondb_owner;

--
-- Name: doctors_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.doctors_id_seq OWNED BY public.doctors.id;


--
-- Name: duty_schedule; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.duty_schedule (
    id integer NOT NULL,
    doctor_id integer,
    duty_date date NOT NULL,
    shift_type text NOT NULL,
    status text DEFAULT 'scheduled'::text NOT NULL,
    notes text,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.duty_schedule OWNER TO neondb_owner;

--
-- Name: duty_schedule_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.duty_schedule_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.duty_schedule_id_seq OWNER TO neondb_owner;

--
-- Name: duty_schedule_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.duty_schedule_id_seq OWNED BY public.duty_schedule.id;


--
-- Name: handovers; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.handovers (
    id integer NOT NULL,
    doctor_id integer,
    handover_date date DEFAULT CURRENT_DATE NOT NULL,
    patient_details text NOT NULL,
    pending_tasks text,
    status text DEFAULT 'active'::text NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.handovers OWNER TO neondb_owner;

--
-- Name: handovers_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.handovers_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.handovers_id_seq OWNER TO neondb_owner;

--
-- Name: handovers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.handovers_id_seq OWNED BY public.handovers.id;


--
-- Name: leave_balances; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.leave_balances (
    id integer NOT NULL,
    doctor_id integer,
    leave_type_id integer,
    balance numeric(10,2) DEFAULT 0 NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.leave_balances OWNER TO neondb_owner;

--
-- Name: leave_balances_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.leave_balances_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.leave_balances_id_seq OWNER TO neondb_owner;

--
-- Name: leave_balances_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.leave_balances_id_seq OWNED BY public.leave_balances.id;


--
-- Name: leave_plans; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.leave_plans (
    id integer NOT NULL,
    doctor_id integer,
    start_date date NOT NULL,
    end_date date NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    notes text,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    leave_type_id integer
);


ALTER TABLE public.leave_plans OWNER TO neondb_owner;

--
-- Name: leave_plans_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.leave_plans_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.leave_plans_id_seq OWNER TO neondb_owner;

--
-- Name: leave_plans_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.leave_plans_id_seq OWNED BY public.leave_plans.id;


--
-- Name: leave_types; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.leave_types (
    id integer NOT NULL,
    name text NOT NULL,
    total_balance numeric(10,2) DEFAULT 0 NOT NULL,
    monthly_accrual numeric(10,2) DEFAULT 0 NOT NULL,
    color text DEFAULT '#2563EB'::text,
    no_clubbing_with jsonb DEFAULT '[]'::jsonb,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.leave_types OWNER TO neondb_owner;

--
-- Name: leave_types_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.leave_types_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.leave_types_id_seq OWNER TO neondb_owner;

--
-- Name: leave_types_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.leave_types_id_seq OWNED BY public.leave_types.id;


--
-- Name: session; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.session (
    id text NOT NULL,
    "expiresAt" timestamp with time zone NOT NULL,
    token text NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "ipAddress" text,
    "userAgent" text,
    "userId" text NOT NULL
);


ALTER TABLE public.session OWNER TO neondb_owner;

--
-- Name: swap_requests; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.swap_requests (
    id integer NOT NULL,
    schedule_id integer,
    requester_id integer,
    target_doctor_id integer,
    status text DEFAULT 'pending'::text NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.swap_requests OWNER TO neondb_owner;

--
-- Name: swap_requests_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.swap_requests_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.swap_requests_id_seq OWNER TO neondb_owner;

--
-- Name: swap_requests_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.swap_requests_id_seq OWNED BY public.swap_requests.id;


--
-- Name: user; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public."user" (
    id text NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    "emailVerified" boolean DEFAULT false NOT NULL,
    image text,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public."user" OWNER TO neondb_owner;

--
-- Name: verification; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.verification (
    id text NOT NULL,
    identifier text NOT NULL,
    value text NOT NULL,
    "expiresAt" timestamp with time zone NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now(),
    "updatedAt" timestamp with time zone DEFAULT now()
);


ALTER TABLE public.verification OWNER TO neondb_owner;

--
-- Name: auth_accounts id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.auth_accounts ALTER COLUMN id SET DEFAULT nextval('public.auth_accounts_id_seq'::regclass);


--
-- Name: auth_sessions id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.auth_sessions ALTER COLUMN id SET DEFAULT nextval('public.auth_sessions_id_seq'::regclass);


--
-- Name: auth_users id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.auth_users ALTER COLUMN id SET DEFAULT nextval('public.auth_users_id_seq'::regclass);


--
-- Name: doctors id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.doctors ALTER COLUMN id SET DEFAULT nextval('public.doctors_id_seq'::regclass);


--
-- Name: duty_schedule id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.duty_schedule ALTER COLUMN id SET DEFAULT nextval('public.duty_schedule_id_seq'::regclass);


--
-- Name: handovers id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.handovers ALTER COLUMN id SET DEFAULT nextval('public.handovers_id_seq'::regclass);


--
-- Name: leave_balances id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.leave_balances ALTER COLUMN id SET DEFAULT nextval('public.leave_balances_id_seq'::regclass);


--
-- Name: leave_plans id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.leave_plans ALTER COLUMN id SET DEFAULT nextval('public.leave_plans_id_seq'::regclass);


--
-- Name: leave_types id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.leave_types ALTER COLUMN id SET DEFAULT nextval('public.leave_types_id_seq'::regclass);


--
-- Name: swap_requests id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.swap_requests ALTER COLUMN id SET DEFAULT nextval('public.swap_requests_id_seq'::regclass);


--
-- Name: account account_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.account
    ADD CONSTRAINT account_pkey PRIMARY KEY (id);


--
-- Name: auth_accounts auth_accounts_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.auth_accounts
    ADD CONSTRAINT auth_accounts_pkey PRIMARY KEY (id);


--
-- Name: auth_sessions auth_sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.auth_sessions
    ADD CONSTRAINT auth_sessions_pkey PRIMARY KEY (id);


--
-- Name: auth_users auth_users_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.auth_users
    ADD CONSTRAINT auth_users_pkey PRIMARY KEY (id);


--
-- Name: auth_verification_token auth_verification_token_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.auth_verification_token
    ADD CONSTRAINT auth_verification_token_pkey PRIMARY KEY (identifier, token);


--
-- Name: doctors doctors_email_key; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.doctors
    ADD CONSTRAINT doctors_email_key UNIQUE (email);


--
-- Name: doctors doctors_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.doctors
    ADD CONSTRAINT doctors_pkey PRIMARY KEY (id);


--
-- Name: duty_schedule duty_schedule_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.duty_schedule
    ADD CONSTRAINT duty_schedule_pkey PRIMARY KEY (id);


--
-- Name: handovers handovers_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.handovers
    ADD CONSTRAINT handovers_pkey PRIMARY KEY (id);


--
-- Name: leave_balances leave_balances_doctor_id_leave_type_id_key; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.leave_balances
    ADD CONSTRAINT leave_balances_doctor_id_leave_type_id_key UNIQUE (doctor_id, leave_type_id);


--
-- Name: leave_balances leave_balances_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.leave_balances
    ADD CONSTRAINT leave_balances_pkey PRIMARY KEY (id);


--
-- Name: leave_plans leave_plans_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.leave_plans
    ADD CONSTRAINT leave_plans_pkey PRIMARY KEY (id);


--
-- Name: leave_types leave_types_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.leave_types
    ADD CONSTRAINT leave_types_pkey PRIMARY KEY (id);


--
-- Name: session session_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.session
    ADD CONSTRAINT session_pkey PRIMARY KEY (id);


--
-- Name: session session_token_key; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.session
    ADD CONSTRAINT session_token_key UNIQUE (token);


--
-- Name: swap_requests swap_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.swap_requests
    ADD CONSTRAINT swap_requests_pkey PRIMARY KEY (id);


--
-- Name: user user_email_key; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."user"
    ADD CONSTRAINT user_email_key UNIQUE (email);


--
-- Name: user user_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."user"
    ADD CONSTRAINT user_pkey PRIMARY KEY (id);


--
-- Name: verification verification_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.verification
    ADD CONSTRAINT verification_pkey PRIMARY KEY (id);


--
-- Name: idx_account_provider; Type: INDEX; Schema: public; Owner: neondb_owner
--

CREATE INDEX idx_account_provider ON public.account USING btree ("providerId", "accountId");


--
-- Name: idx_account_userid; Type: INDEX; Schema: public; Owner: neondb_owner
--

CREATE INDEX idx_account_userid ON public.account USING btree ("userId");


--
-- Name: idx_session_userid; Type: INDEX; Schema: public; Owner: neondb_owner
--

CREATE INDEX idx_session_userid ON public.session USING btree ("userId");


--
-- Name: idx_verification_identifier; Type: INDEX; Schema: public; Owner: neondb_owner
--

CREATE INDEX idx_verification_identifier ON public.verification USING btree (identifier);


--
-- Name: account account_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.account
    ADD CONSTRAINT "account_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."user"(id) ON DELETE CASCADE;


--
-- Name: auth_accounts auth_accounts_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.auth_accounts
    ADD CONSTRAINT "auth_accounts_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.auth_users(id) ON DELETE CASCADE;


--
-- Name: auth_sessions auth_sessions_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.auth_sessions
    ADD CONSTRAINT "auth_sessions_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.auth_users(id) ON DELETE CASCADE;


--
-- Name: duty_schedule duty_schedule_doctor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.duty_schedule
    ADD CONSTRAINT duty_schedule_doctor_id_fkey FOREIGN KEY (doctor_id) REFERENCES public.doctors(id) ON DELETE CASCADE;


--
-- Name: handovers handovers_doctor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.handovers
    ADD CONSTRAINT handovers_doctor_id_fkey FOREIGN KEY (doctor_id) REFERENCES public.doctors(id) ON DELETE CASCADE;


--
-- Name: leave_balances leave_balances_doctor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.leave_balances
    ADD CONSTRAINT leave_balances_doctor_id_fkey FOREIGN KEY (doctor_id) REFERENCES public.doctors(id) ON DELETE CASCADE;


--
-- Name: leave_balances leave_balances_leave_type_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.leave_balances
    ADD CONSTRAINT leave_balances_leave_type_id_fkey FOREIGN KEY (leave_type_id) REFERENCES public.leave_types(id) ON DELETE CASCADE;


--
-- Name: leave_plans leave_plans_doctor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.leave_plans
    ADD CONSTRAINT leave_plans_doctor_id_fkey FOREIGN KEY (doctor_id) REFERENCES public.doctors(id) ON DELETE CASCADE;


--
-- Name: leave_plans leave_plans_leave_type_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.leave_plans
    ADD CONSTRAINT leave_plans_leave_type_id_fkey FOREIGN KEY (leave_type_id) REFERENCES public.leave_types(id);


--
-- Name: session session_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.session
    ADD CONSTRAINT "session_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."user"(id) ON DELETE CASCADE;


--
-- Name: swap_requests swap_requests_requester_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.swap_requests
    ADD CONSTRAINT swap_requests_requester_id_fkey FOREIGN KEY (requester_id) REFERENCES public.doctors(id) ON DELETE CASCADE;


--
-- Name: swap_requests swap_requests_schedule_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.swap_requests
    ADD CONSTRAINT swap_requests_schedule_id_fkey FOREIGN KEY (schedule_id) REFERENCES public.duty_schedule(id) ON DELETE CASCADE;


--
-- Name: swap_requests swap_requests_target_doctor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.swap_requests
    ADD CONSTRAINT swap_requests_target_doctor_id_fkey FOREIGN KEY (target_doctor_id) REFERENCES public.doctors(id) ON DELETE CASCADE;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: public; Owner: cloud_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE cloud_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO neon_superuser WITH GRANT OPTION;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: cloud_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE cloud_admin IN SCHEMA public GRANT ALL ON TABLES TO neon_superuser WITH GRANT OPTION;


--
-- PostgreSQL database dump complete
--



-- Data
COPY "doctors" FROM stdin;
2	Sunil Yadav	codeitinfotech@gmail.com	doctor		2026-06-09 17:50:50.7158+00
3	Dr. Priteeja Sharma	priteeja@hospital.com	doctor	General Medicine	2026-07-05 10:01:18.310789+00
4	Dr. Abhijit Kulkarni	abhijit@hospital.com	doctor	Emergency Medicine	2026-07-05 10:01:18.310789+00
5	Dr. Aditya Patil	aditya@hospital.com	doctor	Internal Medicine	2026-07-05 10:01:18.310789+00
6	Dr. Varsha Mehta	varsha@hospital.com	doctor	Obstetrics & Gynecology	2026-07-05 10:01:18.310789+00
7	Dr. Ashwin Desai	ashwin@hospital.com	doctor	Orthopedics	2026-07-05 10:01:18.310789+00
8	Dr. Amita Joshi	amita@hospital.com	doctor	Cardiology	2026-07-05 10:01:18.310789+00
9	Dr. Tanvi Nair	tanvi@hospital.com	doctor	Pediatrics	2026-07-05 10:01:18.310789+00
10	Dr. Pankaj Rao	pankaj@hospital.com	doctor	Radiology	2026-07-05 10:01:18.310789+00
11	Dr. Shyam Iyer	shyam@hospital.com	coordinator	Anesthesiology	2026-07-05 10:01:18.310789+00
1	Sunil yadav	sunil09623@gmail.com	doctor	test	2026-06-06 08:35:50.840408+00

\.

COPY "duty_schedule" FROM stdin;
1	1	2026-07-01	day	scheduled	\N	2026-07-05 10:02:11.81443+00
2	3	2026-07-02	day	scheduled	\N	2026-07-05 10:02:11.81443+00
3	5	2026-07-03	day	scheduled	\N	2026-07-05 10:02:11.81443+00
4	7	2026-07-04	day	scheduled	\N	2026-07-05 10:02:11.81443+00
5	9	2026-07-05	day	scheduled	\N	2026-07-05 10:02:11.81443+00
6	11	2026-07-06	day	scheduled	\N	2026-07-05 10:02:11.81443+00
7	2	2026-07-07	day	scheduled	\N	2026-07-05 10:02:11.81443+00
8	4	2026-07-08	day	scheduled	\N	2026-07-05 10:02:11.81443+00
9	6	2026-07-09	day	scheduled	\N	2026-07-05 10:02:11.81443+00
10	8	2026-07-10	day	scheduled	\N	2026-07-05 10:02:11.81443+00
11	10	2026-07-11	day	scheduled	\N	2026-07-05 10:02:11.81443+00
12	1	2026-07-12	day	scheduled	\N	2026-07-05 10:02:11.81443+00
13	3	2026-07-13	day	scheduled	\N	2026-07-05 10:02:11.81443+00
14	5	2026-07-14	day	scheduled	\N	2026-07-05 10:02:11.81443+00
15	7	2026-07-15	day	scheduled	\N	2026-07-05 10:02:11.81443+00
16	9	2026-07-16	day	scheduled	\N	2026-07-05 10:02:11.81443+00
17	11	2026-07-17	day	scheduled	\N	2026-07-05 10:02:11.81443+00
18	2	2026-07-18	day	scheduled	\N	2026-07-05 10:02:11.81443+00
19	4	2026-07-19	day	scheduled	\N	2026-07-05 10:02:11.81443+00
20	6	2026-07-20	day	scheduled	\N	2026-07-05 10:02:11.81443+00
21	8	2026-07-21	day	scheduled	\N	2026-07-05 10:02:11.81443+00
22	10	2026-07-22	day	scheduled	\N	2026-07-05 10:02:11.81443+00
23	1	2026-07-23	day	scheduled	\N	2026-07-05 10:02:11.81443+00
24	3	2026-07-24	day	scheduled	\N	2026-07-05 10:02:11.81443+00
25	5	2026-07-25	day	scheduled	\N	2026-07-05 10:02:11.81443+00
26	7	2026-07-26	day	scheduled	\N	2026-07-05 10:02:11.81443+00
27	9	2026-07-27	day	scheduled	\N	2026-07-05 10:02:11.81443+00
28	11	2026-07-28	day	scheduled	\N	2026-07-05 10:02:11.81443+00
29	2	2026-07-29	day	scheduled	\N	2026-07-05 10:02:11.81443+00
30	4	2026-07-30	day	scheduled	\N	2026-07-05 10:02:11.81443+00
31	6	2026-07-31	day	scheduled	\N	2026-07-05 10:02:11.81443+00
32	2	2026-07-01	day	scheduled	\N	2026-07-05 10:02:11.81443+00
33	4	2026-07-02	day	scheduled	\N	2026-07-05 10:02:11.81443+00
34	6	2026-07-03	day	scheduled	\N	2026-07-05 10:02:11.81443+00
35	8	2026-07-04	day	scheduled	\N	2026-07-05 10:02:11.81443+00
36	10	2026-07-05	day	scheduled	\N	2026-07-05 10:02:11.81443+00
37	1	2026-07-06	day	scheduled	\N	2026-07-05 10:02:11.81443+00
38	3	2026-07-07	day	scheduled	\N	2026-07-05 10:02:11.81443+00
39	5	2026-07-08	day	scheduled	\N	2026-07-05 10:02:11.81443+00
40	7	2026-07-09	day	scheduled	\N	2026-07-05 10:02:11.81443+00
41	9	2026-07-10	day	scheduled	\N	2026-07-05 10:02:11.81443+00
42	11	2026-07-11	day	scheduled	\N	2026-07-05 10:02:11.81443+00
43	2	2026-07-12	day	scheduled	\N	2026-07-05 10:02:11.81443+00
44	4	2026-07-13	day	scheduled	\N	2026-07-05 10:02:11.81443+00
45	6	2026-07-14	day	scheduled	\N	2026-07-05 10:02:11.81443+00
46	8	2026-07-15	day	scheduled	\N	2026-07-05 10:02:11.81443+00
47	10	2026-07-16	day	scheduled	\N	2026-07-05 10:02:11.81443+00
48	1	2026-07-17	day	scheduled	\N	2026-07-05 10:02:11.81443+00
49	3	2026-07-18	day	scheduled	\N	2026-07-05 10:02:11.81443+00
50	5	2026-07-19	day	scheduled	\N	2026-07-05 10:02:11.81443+00
51	7	2026-07-20	day	scheduled	\N	2026-07-05 10:02:11.81443+00
52	9	2026-07-21	day	scheduled	\N	2026-07-05 10:02:11.81443+00
53	11	2026-07-22	day	scheduled	\N	2026-07-05 10:02:11.81443+00
54	2	2026-07-23	day	scheduled	\N	2026-07-05 10:02:11.81443+00
55	4	2026-07-24	day	scheduled	\N	2026-07-05 10:02:11.81443+00
56	6	2026-07-25	day	scheduled	\N	2026-07-05 10:02:11.81443+00
57	8	2026-07-26	day	scheduled	\N	2026-07-05 10:02:11.81443+00
58	10	2026-07-27	day	scheduled	\N	2026-07-05 10:02:11.81443+00
59	1	2026-07-28	day	scheduled	\N	2026-07-05 10:02:11.81443+00
60	3	2026-07-29	day	scheduled	\N	2026-07-05 10:02:11.81443+00
61	5	2026-07-30	day	scheduled	\N	2026-07-05 10:02:11.81443+00
62	7	2026-07-31	day	scheduled	\N	2026-07-05 10:02:11.81443+00
63	4	2026-07-01	night	scheduled	\N	2026-07-05 10:02:11.81443+00
64	6	2026-07-02	night	scheduled	\N	2026-07-05 10:02:11.81443+00
65	8	2026-07-03	night	scheduled	\N	2026-07-05 10:02:11.81443+00
66	10	2026-07-04	night	scheduled	\N	2026-07-05 10:02:11.81443+00
67	1	2026-07-05	night	scheduled	\N	2026-07-05 10:02:11.81443+00
68	3	2026-07-06	night	scheduled	\N	2026-07-05 10:02:11.81443+00
69	5	2026-07-07	night	scheduled	\N	2026-07-05 10:02:11.81443+00
70	7	2026-07-08	night	scheduled	\N	2026-07-05 10:02:11.81443+00
71	9	2026-07-09	night	scheduled	\N	2026-07-05 10:02:11.81443+00
72	11	2026-07-10	night	scheduled	\N	2026-07-05 10:02:11.81443+00
73	2	2026-07-11	night	scheduled	\N	2026-07-05 10:02:11.81443+00
74	4	2026-07-12	night	scheduled	\N	2026-07-05 10:02:11.81443+00
75	6	2026-07-13	night	scheduled	\N	2026-07-05 10:02:11.81443+00
76	8	2026-07-14	night	scheduled	\N	2026-07-05 10:02:11.81443+00
77	10	2026-07-15	night	scheduled	\N	2026-07-05 10:02:11.81443+00
78	1	2026-07-16	night	scheduled	\N	2026-07-05 10:02:11.81443+00
79	3	2026-07-17	night	scheduled	\N	2026-07-05 10:02:11.81443+00
80	5	2026-07-18	night	scheduled	\N	2026-07-05 10:02:11.81443+00
81	7	2026-07-19	night	scheduled	\N	2026-07-05 10:02:11.81443+00
82	9	2026-07-20	night	scheduled	\N	2026-07-05 10:02:11.81443+00
83	11	2026-07-21	night	scheduled	\N	2026-07-05 10:02:11.81443+00
84	2	2026-07-22	night	scheduled	\N	2026-07-05 10:02:11.81443+00
85	4	2026-07-23	night	scheduled	\N	2026-07-05 10:02:11.81443+00
86	6	2026-07-24	night	scheduled	\N	2026-07-05 10:02:11.81443+00
87	8	2026-07-25	night	scheduled	\N	2026-07-05 10:02:11.81443+00
88	10	2026-07-26	night	scheduled	\N	2026-07-05 10:02:11.81443+00
89	1	2026-07-27	night	scheduled	\N	2026-07-05 10:02:11.81443+00
90	3	2026-07-28	night	scheduled	\N	2026-07-05 10:02:11.81443+00
91	5	2026-07-29	night	scheduled	\N	2026-07-05 10:02:11.81443+00
92	7	2026-07-30	night	scheduled	\N	2026-07-05 10:02:11.81443+00
93	9	2026-07-31	night	scheduled	\N	2026-07-05 10:02:11.81443+00
94	5	2026-07-01	night	scheduled	\N	2026-07-05 10:02:11.81443+00
95	7	2026-07-02	night	scheduled	\N	2026-07-05 10:02:11.81443+00
96	9	2026-07-03	night	scheduled	\N	2026-07-05 10:02:11.81443+00
97	11	2026-07-04	night	scheduled	\N	2026-07-05 10:02:11.81443+00
98	2	2026-07-05	night	scheduled	\N	2026-07-05 10:02:11.81443+00
99	4	2026-07-06	night	scheduled	\N	2026-07-05 10:02:11.81443+00
100	6	2026-07-07	night	scheduled	\N	2026-07-05 10:02:11.81443+00
101	8	2026-07-08	night	scheduled	\N	2026-07-05 10:02:11.81443+00
102	10	2026-07-09	night	scheduled	\N	2026-07-05 10:02:11.81443+00
103	1	2026-07-10	night	scheduled	\N	2026-07-05 10:02:11.81443+00
104	3	2026-07-11	night	scheduled	\N	2026-07-05 10:02:11.81443+00
105	5	2026-07-12	night	scheduled	\N	2026-07-05 10:02:11.81443+00
106	7	2026-07-13	night	scheduled	\N	2026-07-05 10:02:11.81443+00
107	9	2026-07-14	night	scheduled	\N	2026-07-05 10:02:11.81443+00
108	11	2026-07-15	night	scheduled	\N	2026-07-05 10:02:11.81443+00
109	2	2026-07-16	night	scheduled	\N	2026-07-05 10:02:11.81443+00
110	4	2026-07-17	night	scheduled	\N	2026-07-05 10:02:11.81443+00
111	6	2026-07-18	night	scheduled	\N	2026-07-05 10:02:11.81443+00
112	8	2026-07-19	night	scheduled	\N	2026-07-05 10:02:11.81443+00
113	10	2026-07-20	night	scheduled	\N	2026-07-05 10:02:11.81443+00
114	1	2026-07-21	night	scheduled	\N	2026-07-05 10:02:11.81443+00
115	3	2026-07-22	night	scheduled	\N	2026-07-05 10:02:11.81443+00
116	5	2026-07-23	night	scheduled	\N	2026-07-05 10:02:11.81443+00
117	7	2026-07-24	night	scheduled	\N	2026-07-05 10:02:11.81443+00
118	9	2026-07-25	night	scheduled	\N	2026-07-05 10:02:11.81443+00
119	11	2026-07-26	night	scheduled	\N	2026-07-05 10:02:11.81443+00
120	2	2026-07-27	night	scheduled	\N	2026-07-05 10:02:11.81443+00
121	4	2026-07-28	night	scheduled	\N	2026-07-05 10:02:11.81443+00
122	6	2026-07-29	night	scheduled	\N	2026-07-05 10:02:11.81443+00
123	8	2026-07-30	night	scheduled	\N	2026-07-05 10:02:11.81443+00
124	10	2026-07-31	night	scheduled	\N	2026-07-05 10:02:11.81443+00
125	3	2026-06-01	day	scheduled	Day Duty	2026-07-05 10:11:55.928156+00
126	4	2026-06-01	night	scheduled	Night Duty	2026-07-05 10:11:55.928156+00
127	5	2026-06-01	post	scheduled	Post Duty	2026-07-05 10:11:55.928156+00
128	6	2026-06-01	off	scheduled	Off Duty	2026-07-05 10:11:55.928156+00
129	11	2026-06-01	rmd_thane	scheduled	RMD Thane	2026-07-05 10:11:55.928156+00
130	7	2026-06-01	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
131	8	2026-06-01	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
132	9	2026-06-01	rmd_guleli	scheduled	RMD Guleli	2026-07-05 10:11:55.928156+00
133	10	2026-06-01	leave	scheduled	Leave/Training	2026-07-05 10:11:55.928156+00
134	7	2026-06-02	day	scheduled	Day Duty	2026-07-05 10:11:55.928156+00
135	3	2026-06-02	night	scheduled	Night Duty	2026-07-05 10:11:55.928156+00
136	4	2026-06-02	post	scheduled	Post Duty	2026-07-05 10:11:55.928156+00
137	5	2026-06-02	off	scheduled	Off Duty	2026-07-05 10:11:55.928156+00
138	6	2026-06-02	rmd_thane	scheduled	RMD Thane	2026-07-05 10:11:55.928156+00
139	8	2026-06-02	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
140	9	2026-06-02	rmd_advoi	scheduled	RMD Advoi	2026-07-05 10:11:55.928156+00
141	10	2026-06-02	leave	scheduled	Leave/Training	2026-07-05 10:11:55.928156+00
142	9	2026-06-03	day	scheduled	Day Duty	2026-07-05 10:11:55.928156+00
143	7	2026-06-03	night	scheduled	Night Duty	2026-07-05 10:11:55.928156+00
144	3	2026-06-03	post	scheduled	Post Duty	2026-07-05 10:11:55.928156+00
145	4	2026-06-03	off	scheduled	Off Duty	2026-07-05 10:11:55.928156+00
146	5	2026-06-03	rmd_thane	scheduled	RMD Thane	2026-07-05 10:11:55.928156+00
147	8	2026-06-03	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
148	6	2026-06-03	rmd_guleli	scheduled	RMD Guleli	2026-07-05 10:11:55.928156+00
149	10	2026-06-03	leave	scheduled	Leave/Training	2026-07-05 10:11:55.928156+00
150	5	2026-06-04	day	scheduled	Day Duty	2026-07-05 10:11:55.928156+00
151	9	2026-06-04	night	scheduled	Night Duty	2026-07-05 10:11:55.928156+00
152	7	2026-06-04	post	scheduled	Post Duty	2026-07-05 10:11:55.928156+00
153	3	2026-06-04	off	scheduled	Off Duty	2026-07-05 10:11:55.928156+00
154	4	2026-06-04	rmd_thane	scheduled	RMD Thane	2026-07-05 10:11:55.928156+00
155	8	2026-06-04	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
156	10	2026-06-04	leave	scheduled	Leave/Training	2026-07-05 10:11:55.928156+00
157	6	2026-06-05	day	scheduled	Day Duty	2026-07-05 10:11:55.928156+00
158	5	2026-06-05	night	scheduled	Night Duty	2026-07-05 10:11:55.928156+00
159	9	2026-06-05	post	scheduled	Post Duty	2026-07-05 10:11:55.928156+00
160	7	2026-06-05	off	scheduled	Off Duty	2026-07-05 10:11:55.928156+00
161	3	2026-06-05	rmd_thane	scheduled	RMD Thane	2026-07-05 10:11:55.928156+00
162	8	2026-06-05	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
163	4	2026-06-05	rmd_guleli	scheduled	RMD Guleli	2026-07-05 10:11:55.928156+00
164	10	2026-06-05	leave	scheduled	Leave/Training	2026-07-05 10:11:55.928156+00
165	8	2026-06-06	day	scheduled	Day Duty	2026-07-05 10:11:55.928156+00
166	6	2026-06-06	night	scheduled	Night Duty	2026-07-05 10:11:55.928156+00
167	5	2026-06-06	post	scheduled	Post Duty	2026-07-05 10:11:55.928156+00
168	9	2026-06-06	off	scheduled	Off Duty	2026-07-05 10:11:55.928156+00
169	7	2026-06-06	rmd_thane	scheduled	RMD Thane	2026-07-05 10:11:55.928156+00
170	10	2026-06-06	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
171	4	2026-06-06	rmd_advoi	scheduled	RMD Advoi	2026-07-05 10:11:55.928156+00
172	3	2026-06-06	leave	scheduled	Leave/Training	2026-07-05 10:11:55.928156+00
173	3	2026-06-07	day	scheduled	Day Duty (Holiday)	2026-07-05 10:11:55.928156+00
174	8	2026-06-07	night	scheduled	Night Duty (Holiday)	2026-07-05 10:11:55.928156+00
175	6	2026-06-07	post	scheduled	Post Duty (Holiday)	2026-07-05 10:11:55.928156+00
176	5	2026-06-07	off	scheduled	Off Duty (Holiday)	2026-07-05 10:11:55.928156+00
177	10	2026-06-08	day	scheduled	Day Duty	2026-07-05 10:11:55.928156+00
178	3	2026-06-08	night	scheduled	Night Duty	2026-07-05 10:11:55.928156+00
179	8	2026-06-08	post	scheduled	Post Duty	2026-07-05 10:11:55.928156+00
180	6	2026-06-08	off	scheduled	Off Duty	2026-07-05 10:11:55.928156+00
181	11	2026-06-08	rmd_thane	scheduled	RMD Thane	2026-07-05 10:11:55.928156+00
182	5	2026-06-08	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
183	4	2026-06-08	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
184	9	2026-06-08	rmd_guleli	scheduled	RMD Guleli	2026-07-05 10:11:55.928156+00
185	7	2026-06-08	leave	scheduled	Leave/Training	2026-07-05 10:11:55.928156+00
186	7	2026-06-09	day	scheduled	Day Duty	2026-07-05 10:11:55.928156+00
187	10	2026-06-09	night	scheduled	Night Duty	2026-07-05 10:11:55.928156+00
188	3	2026-06-09	post	scheduled	Post Duty	2026-07-05 10:11:55.928156+00
189	8	2026-06-09	off	scheduled	Off Duty	2026-07-05 10:11:55.928156+00
190	5	2026-06-09	rmd_thane	scheduled	RMD Thane	2026-07-05 10:11:55.928156+00
191	9	2026-06-09	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
192	4	2026-06-09	leave	scheduled	Leave/Training	2026-07-05 10:11:55.928156+00
193	6	2026-06-09	leave	scheduled	Leave/Training	2026-07-05 10:11:55.928156+00
194	4	2026-06-10	day	scheduled	Day Duty	2026-07-05 10:11:55.928156+00
195	7	2026-06-10	night	scheduled	Night Duty	2026-07-05 10:11:55.928156+00
196	10	2026-06-10	post	scheduled	Post Duty	2026-07-05 10:11:55.928156+00
197	3	2026-06-10	off	scheduled	Off Duty	2026-07-05 10:11:55.928156+00
198	8	2026-06-10	rmd_thane	scheduled	RMD Thane	2026-07-05 10:11:55.928156+00
199	5	2026-06-10	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
200	9	2026-06-10	rmd_guleli	scheduled	RMD Guleli	2026-07-05 10:11:55.928156+00
201	6	2026-06-10	leave	scheduled	Leave/Training	2026-07-05 10:11:55.928156+00
202	8	2026-06-11	day	scheduled	Day Duty	2026-07-05 10:11:55.928156+00
203	4	2026-06-11	night	scheduled	Night Duty	2026-07-05 10:11:55.928156+00
204	7	2026-06-11	post	scheduled	Post Duty	2026-07-05 10:11:55.928156+00
205	10	2026-06-11	off	scheduled	Off Duty	2026-07-05 10:11:55.928156+00
206	3	2026-06-11	rmd_thane	scheduled	RMD Thane	2026-07-05 10:11:55.928156+00
207	9	2026-06-11	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
208	5	2026-06-11	rmd_advoi	scheduled	RMD Advoi	2026-07-05 10:11:55.928156+00
209	6	2026-06-11	leave	scheduled	Leave/Training	2026-07-05 10:11:55.928156+00
210	5	2026-06-12	day	scheduled	Day Duty	2026-07-05 10:11:55.928156+00
211	8	2026-06-12	night	scheduled	Night Duty	2026-07-05 10:11:55.928156+00
212	4	2026-06-12	post	scheduled	Post Duty	2026-07-05 10:11:55.928156+00
213	7	2026-06-12	off	scheduled	Off Duty	2026-07-05 10:11:55.928156+00
214	10	2026-06-12	rmd_thane	scheduled	RMD Thane	2026-07-05 10:11:55.928156+00
215	3	2026-06-12	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
216	9	2026-06-12	rmd_guleli	scheduled	RMD Guleli	2026-07-05 10:11:55.928156+00
217	6	2026-06-12	leave	scheduled	Leave/Training	2026-07-05 10:11:55.928156+00
218	9	2026-06-13	day	scheduled	Day Duty	2026-07-05 10:11:55.928156+00
219	5	2026-06-13	night	scheduled	Night Duty	2026-07-05 10:11:55.928156+00
220	8	2026-06-13	post	scheduled	Post Duty	2026-07-05 10:11:55.928156+00
221	4	2026-06-13	off	scheduled	Off Duty	2026-07-05 10:11:55.928156+00
222	7	2026-06-13	rmd_thane	scheduled	RMD Thane	2026-07-05 10:11:55.928156+00
223	10	2026-06-13	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
224	3	2026-06-13	rmd_advoi	scheduled	RMD Advoi	2026-07-05 10:11:55.928156+00
225	6	2026-06-13	leave	scheduled	Leave/Training	2026-07-05 10:11:55.928156+00
226	10	2026-06-14	day	scheduled	Day Duty (Holiday)	2026-07-05 10:11:55.928156+00
227	9	2026-06-14	night	scheduled	Night Duty (Holiday)	2026-07-05 10:11:55.928156+00
228	5	2026-06-14	post	scheduled	Post Duty (Holiday)	2026-07-05 10:11:55.928156+00
229	8	2026-06-14	off	scheduled	Off Duty (Holiday)	2026-07-05 10:11:55.928156+00
230	6	2026-06-14	leave	scheduled	Leave/Training	2026-07-05 10:11:55.928156+00
231	7	2026-06-15	day	scheduled	Day Duty	2026-07-05 10:11:55.928156+00
232	10	2026-06-15	night	scheduled	Night Duty	2026-07-05 10:11:55.928156+00
233	9	2026-06-15	post	scheduled	Post Duty	2026-07-05 10:11:55.928156+00
234	5	2026-06-15	off	scheduled	Off Duty	2026-07-05 10:11:55.928156+00
235	11	2026-06-15	rmd_thane	scheduled	RMD Thane	2026-07-05 10:11:55.928156+00
236	8	2026-06-15	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
237	4	2026-06-15	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
238	3	2026-06-15	rmd_guleli	scheduled	RMD Guleli	2026-07-05 10:11:55.928156+00
239	6	2026-06-15	leave	scheduled	Leave/Training	2026-07-05 10:11:55.928156+00
240	6	2026-06-16	day	scheduled	Day Duty	2026-07-05 10:11:55.928156+00
241	7	2026-06-16	night	scheduled	Night Duty	2026-07-05 10:11:55.928156+00
242	10	2026-06-16	post	scheduled	Post Duty	2026-07-05 10:11:55.928156+00
243	9	2026-06-16	off	scheduled	Off Duty	2026-07-05 10:11:55.928156+00
244	4	2026-06-16	rmd_thane	scheduled	RMD Thane	2026-07-05 10:11:55.928156+00
245	5	2026-06-16	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
246	3	2026-06-16	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
247	8	2026-06-16	rmd_advoi	scheduled	RMD Advoi	2026-07-05 10:11:55.928156+00
248	8	2026-06-17	day	scheduled	Day Duty	2026-07-05 10:11:55.928156+00
249	6	2026-06-17	night	scheduled	Night Duty	2026-07-05 10:11:55.928156+00
250	7	2026-06-17	post	scheduled	Post Duty	2026-07-05 10:11:55.928156+00
251	10	2026-06-17	off	scheduled	Off Duty	2026-07-05 10:11:55.928156+00
252	9	2026-06-17	rmd_thane	scheduled	RMD Thane	2026-07-05 10:11:55.928156+00
253	3	2026-06-17	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
254	4	2026-06-17	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
255	5	2026-06-17	rmd_guleli	scheduled	RMD Guleli	2026-07-05 10:11:55.928156+00
256	3	2026-06-18	day	scheduled	Day Duty	2026-07-05 10:11:55.928156+00
257	8	2026-06-18	night	scheduled	Night Duty	2026-07-05 10:11:55.928156+00
258	6	2026-06-18	post	scheduled	Post Duty	2026-07-05 10:11:55.928156+00
259	7	2026-06-18	off	scheduled	Off Duty	2026-07-05 10:11:55.928156+00
260	10	2026-06-18	rmd_thane	scheduled	RMD Thane	2026-07-05 10:11:55.928156+00
261	5	2026-06-18	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
262	9	2026-06-18	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
263	4	2026-06-18	rmd_advoi	scheduled	RMD Advoi	2026-07-05 10:11:55.928156+00
264	10	2026-06-19	day	scheduled	Day Duty	2026-07-05 10:11:55.928156+00
265	3	2026-06-19	night	scheduled	Night Duty	2026-07-05 10:11:55.928156+00
266	8	2026-06-19	post	scheduled	Post Duty	2026-07-05 10:11:55.928156+00
267	6	2026-06-19	off	scheduled	Off Duty	2026-07-05 10:11:55.928156+00
268	5	2026-06-19	rmd_thane	scheduled	RMD Thane	2026-07-05 10:11:55.928156+00
269	4	2026-06-19	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
270	7	2026-06-19	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
271	9	2026-06-19	rmd_guleli	scheduled	RMD Guleli	2026-07-05 10:11:55.928156+00
272	4	2026-06-20	day	scheduled	Day Duty	2026-07-05 10:11:55.928156+00
273	10	2026-06-20	night	scheduled	Night Duty	2026-07-05 10:11:55.928156+00
274	3	2026-06-20	post	scheduled	Post Duty	2026-07-05 10:11:55.928156+00
275	8	2026-06-20	off	scheduled	Off Duty	2026-07-05 10:11:55.928156+00
276	6	2026-06-20	rmd_thane	scheduled	RMD Thane	2026-07-05 10:11:55.928156+00
277	9	2026-06-20	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
278	5	2026-06-20	rmd_advoi	scheduled	RMD Advoi	2026-07-05 10:11:55.928156+00
279	7	2026-06-21	day	scheduled	Day Duty (Holiday)	2026-07-05 10:11:55.928156+00
280	4	2026-06-21	night	scheduled	Night Duty (Holiday)	2026-07-05 10:11:55.928156+00
281	10	2026-06-21	post	scheduled	Post Duty (Holiday)	2026-07-05 10:11:55.928156+00
282	3	2026-06-21	off	scheduled	Off Duty (Holiday)	2026-07-05 10:11:55.928156+00
283	5	2026-06-22	day	scheduled	Day Duty	2026-07-05 10:11:55.928156+00
284	7	2026-06-22	night	scheduled	Night Duty	2026-07-05 10:11:55.928156+00
285	4	2026-06-22	post	scheduled	Post Duty	2026-07-05 10:11:55.928156+00
286	10	2026-06-22	off	scheduled	Off Duty	2026-07-05 10:11:55.928156+00
287	11	2026-06-22	rmd_thane	scheduled	RMD Thane	2026-07-05 10:11:55.928156+00
288	8	2026-06-22	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
289	9	2026-06-22	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
290	6	2026-06-22	rmd_guleli	scheduled	RMD Guleli	2026-07-05 10:11:55.928156+00
291	9	2026-06-23	day	scheduled	Day Duty	2026-07-05 10:11:55.928156+00
292	5	2026-06-23	night	scheduled	Night Duty	2026-07-05 10:11:55.928156+00
293	7	2026-06-23	post	scheduled	Post Duty	2026-07-05 10:11:55.928156+00
294	4	2026-06-23	off	scheduled	Off Duty	2026-07-05 10:11:55.928156+00
295	10	2026-06-23	rmd_thane	scheduled	RMD Thane	2026-07-05 10:11:55.928156+00
296	8	2026-06-23	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
297	6	2026-06-23	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
298	3	2026-06-23	rmd_advoi	scheduled	RMD Advoi	2026-07-05 10:11:55.928156+00
299	3	2026-06-24	day	scheduled	Day Duty	2026-07-05 10:11:55.928156+00
300	9	2026-06-24	night	scheduled	Night Duty	2026-07-05 10:11:55.928156+00
301	5	2026-06-24	post	scheduled	Post Duty	2026-07-05 10:11:55.928156+00
302	7	2026-06-24	off	scheduled	Off Duty	2026-07-05 10:11:55.928156+00
303	4	2026-06-24	rmd_thane	scheduled	RMD Thane	2026-07-05 10:11:55.928156+00
304	10	2026-06-24	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
305	8	2026-06-24	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
306	6	2026-06-24	rmd_guleli	scheduled	RMD Guleli	2026-07-05 10:11:55.928156+00
307	10	2026-06-25	day	scheduled	Day Duty	2026-07-05 10:11:55.928156+00
308	3	2026-06-25	night	scheduled	Night Duty	2026-07-05 10:11:55.928156+00
309	9	2026-06-25	post	scheduled	Post Duty	2026-07-05 10:11:55.928156+00
310	5	2026-06-25	off	scheduled	Off Duty	2026-07-05 10:11:55.928156+00
311	7	2026-06-25	rmd_thane	scheduled	RMD Thane	2026-07-05 10:11:55.928156+00
312	4	2026-06-25	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
313	6	2026-06-25	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
314	8	2026-06-25	rmd_advoi	scheduled	RMD Advoi	2026-07-05 10:11:55.928156+00
315	4	2026-06-26	day	scheduled	Day Duty	2026-07-05 10:11:55.928156+00
316	10	2026-06-26	night	scheduled	Night Duty	2026-07-05 10:11:55.928156+00
317	3	2026-06-26	post	scheduled	Post Duty	2026-07-05 10:11:55.928156+00
318	9	2026-06-26	off	scheduled	Off Duty	2026-07-05 10:11:55.928156+00
319	5	2026-06-26	rmd_thane	scheduled	RMD Thane	2026-07-05 10:11:55.928156+00
320	7	2026-06-26	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
321	8	2026-06-26	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
322	6	2026-06-26	rmd_guleli	scheduled	RMD Guleli	2026-07-05 10:11:55.928156+00
323	5	2026-06-27	day	scheduled	Day Duty	2026-07-05 10:11:55.928156+00
324	4	2026-06-27	night	scheduled	Night Duty	2026-07-05 10:11:55.928156+00
325	10	2026-06-27	post	scheduled	Post Duty	2026-07-05 10:11:55.928156+00
326	3	2026-06-27	off	scheduled	Off Duty	2026-07-05 10:11:55.928156+00
327	9	2026-06-27	rmd_thane	scheduled	RMD Thane	2026-07-05 10:11:55.928156+00
328	6	2026-06-27	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
329	8	2026-06-27	rmd_advoi	scheduled	RMD Advoi	2026-07-05 10:11:55.928156+00
330	6	2026-06-28	day	scheduled	Day Duty (Holiday)	2026-07-05 10:11:55.928156+00
331	5	2026-06-28	night	scheduled	Night Duty (Holiday)	2026-07-05 10:11:55.928156+00
332	4	2026-06-28	post	scheduled	Post Duty (Holiday)	2026-07-05 10:11:55.928156+00
333	10	2026-06-28	off	scheduled	Off Duty (Holiday)	2026-07-05 10:11:55.928156+00
334	8	2026-06-29	day	scheduled	Day Duty	2026-07-05 10:11:55.928156+00
335	6	2026-06-29	night	scheduled	Night Duty	2026-07-05 10:11:55.928156+00
336	5	2026-06-29	post	scheduled	Post Duty	2026-07-05 10:11:55.928156+00
337	4	2026-06-29	off	scheduled	Off Duty	2026-07-05 10:11:55.928156+00
338	11	2026-06-29	rmd_thane	scheduled	RMD Thane	2026-07-05 10:11:55.928156+00
339	9	2026-06-29	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
340	10	2026-06-29	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
341	3	2026-06-29	rmd_guleli	scheduled	RMD Guleli	2026-07-05 10:11:55.928156+00
342	9	2026-06-30	day	scheduled	Day Duty	2026-07-05 10:11:55.928156+00
343	8	2026-06-30	night	scheduled	Night Duty	2026-07-05 10:11:55.928156+00
344	6	2026-06-30	post	scheduled	Post Duty	2026-07-05 10:11:55.928156+00
345	5	2026-06-30	off	scheduled	Off Duty	2026-07-05 10:11:55.928156+00
346	4	2026-06-30	rmd_thane	scheduled	RMD Thane	2026-07-05 10:11:55.928156+00
347	7	2026-06-30	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
348	3	2026-06-30	opd	scheduled	OPD	2026-07-05 10:11:55.928156+00
349	10	2026-06-30	rmd_advoi	scheduled	RMD Advoi	2026-07-05 10:11:55.928156+00

\.

COPY "handovers" FROM stdin;
1	3	2026-07-04	Pt. Ramesh Kumar (M/52) — Hypertension + DM. BP 160/100 on admission. Started amlodipine 5mg, metformin 500mg BD. Awaiting echo report.	Echo report review, adjust antihypertensive if BP not controlled by morning round.	active	2026-07-05 10:02:32.793951+00
2	4	2026-07-04	Pt. Sunita Bai (F/34) — Post-op appendectomy Day 2. Wound clean, no fever. Diet started. Pt. Kishan Lal (M/67) — COPD exacerbation, on nebulization q6h.	Check CBC tomorrow morning. Kishan Lal O2 sat to be monitored every 2h overnight.	active	2026-07-05 10:02:32.793951+00
3	5	2026-07-03	Pt. Meera Joshi (F/28) — Dengue, Plt 85K, on IV fluids 2L/day. Pt. Arjun Singh (M/19) — Fracture left tibia post-op day 1, pain well controlled.	Meera Joshi repeat platelet count tomorrow 6AM. Physiotherapy consult for Arjun.	active	2026-07-05 10:02:32.793951+00
4	2	2026-07-02	Pt. Geeta Rao (F/45) — Admitted for chest pain workup. Troponin negative x2. ECG normal. Stress test scheduled for tomorrow.	Cardiology consult follow-up. Discharge if stress test clear.	completed	2026-07-05 10:02:32.793951+00
5	6	2026-07-01	Pt. Priya Sharma (F/30) — 36 weeks primigravida, mild pre-eclampsia. BP 140/90, on labetalol. CTG normal.	Daily BP monitoring, repeat urine protein, keep OT on standby.	active	2026-07-05 10:02:32.793951+00

\.

COPY "leave_plans" FROM stdin;
1	1	2026-06-16	2026-06-18	pending	Viral fever - need rest	2026-06-14 07:59:54.113659+00	2
2	2	2026-06-20	2026-06-25	pending	Annual vacation	2026-06-14 08:00:01.644021+00	1
3	3	2026-07-10	2026-07-12	approved	Annual family vacation	2026-07-05 10:02:32.793951+00	1
4	5	2026-07-15	2026-07-16	approved	Medical appointment	2026-07-05 10:02:32.793951+00	2
5	8	2026-07-20	2026-07-22	approved	Conference in Mumbai	2026-07-05 10:02:32.793951+00	3
6	10	2026-07-07	2026-07-07	approved	Personal work	2026-07-05 10:02:32.793951+00	3
7	4	2026-07-18	2026-07-20	pending	Attending a family function	2026-07-05 10:02:32.793951+00	1
8	6	2026-07-25	2026-07-28	pending	Surgery follow-up rest	2026-07-05 10:02:32.793951+00	2
9	9	2026-07-14	2026-07-14	pending	Child school event	2026-07-05 10:02:32.793951+00	3
10	7	2026-07-01	2026-07-05	rejected	Too many doctors on leave	2026-07-05 10:02:32.793951+00	1

\.

COPY "auth_users" FROM stdin;
1	Sunil yadav	sunil09623@gmail.com	\N	\N
2	Sunil Yadav	codeitinfotech@gmail.com	\N	\N

\.

COPY "auth_accounts" FROM stdin;
1	1	credentials	credentials	1	\N	\N	\N	\N	\N	\N	\N	$argon2id$v=19$m=65536,t=3,p=4$aek9Ks1KOgqvDw4l/p+SJw$U9wULuvO3zezImn2a9U9OodR+zTcEEhz9uK5T7DJ7gg
2	2	credentials	credentials	2	\N	\N	\N	\N	\N	\N	\N	$argon2id$v=19$m=65536,t=3,p=4$qd1lUZAgTRh39Nedrgq2jw$DXPVVhsBNK9+0/k3us7A7Gnu0B8xnImaWc41TkPJHz8

\.

COPY "auth_sessions" FROM stdin;
1	1	2026-07-09 18:25:48.096+00	0fbd0205d52243e792db95a0b3c9e0ee1781029548096
2	1	2026-07-09 18:26:32.985+00	4b1cc4f10d324f2e9fdd8f5202118e7b1781029592985
3	1	2026-07-09 18:31:06.144+00	565fa466d92e4870a40445100438aad21781029866144
4	1	2026-07-11 14:04:43.268+00	8f5a217b1f794c769d48001daef0c9ca1781186683268
5	1	2026-07-13 15:04:58.961+00	99a254326cb64c82bdbf895c66acc4441781363098961
6	1	2026-08-04 09:35:30.564+00	e543075884e74b12a7f0efcd5652365e1783244130564

\.

COPY "leave_balances" FROM stdin;
1	1	1	20.00	2026-06-14 07:59:42.711066+00
3	1	3	8.00	2026-06-14 07:59:42.711066+00
4	1	4	4.00	2026-06-14 07:59:42.711066+00
5	1	5	2.00	2026-06-14 07:59:42.711066+00
7	2	2	12.00	2026-06-14 07:59:45.066275+00
8	2	3	8.00	2026-06-14 07:59:45.066275+00
9	2	4	4.00	2026-06-14 07:59:45.066275+00
10	2	5	2.00	2026-06-14 07:59:45.066275+00
2	1	2	9.00	2026-06-14 07:59:57.277702+00
6	2	1	14.00	2026-06-14 08:00:04.36314+00
33	3	3	8.00	2026-07-05 10:01:31.108418+00
34	3	4	4.00	2026-07-05 10:01:31.108418+00
35	3	5	2.00	2026-07-05 10:01:31.108418+00
38	4	3	8.00	2026-07-05 10:01:31.108418+00
39	4	4	4.00	2026-07-05 10:01:31.108418+00
40	4	5	2.00	2026-07-05 10:01:31.108418+00
43	5	3	8.00	2026-07-05 10:01:31.108418+00
44	5	4	4.00	2026-07-05 10:01:31.108418+00
45	5	5	2.00	2026-07-05 10:01:31.108418+00
47	6	2	12.00	2026-07-05 10:01:31.108418+00
48	6	3	8.00	2026-07-05 10:01:31.108418+00
49	6	4	4.00	2026-07-05 10:01:31.108418+00
50	6	5	2.00	2026-07-05 10:01:31.108418+00
52	7	2	12.00	2026-07-05 10:01:31.108418+00
54	7	4	4.00	2026-07-05 10:01:31.108418+00
55	7	5	2.00	2026-07-05 10:01:31.108418+00
57	8	2	12.00	2026-07-05 10:01:31.108418+00
58	8	3	8.00	2026-07-05 10:01:31.108418+00
59	8	4	4.00	2026-07-05 10:01:31.108418+00
60	8	5	2.00	2026-07-05 10:01:31.108418+00
61	9	1	20.00	2026-07-05 10:01:31.108418+00
63	9	3	8.00	2026-07-05 10:01:31.108418+00
64	9	4	4.00	2026-07-05 10:01:31.108418+00
65	9	5	2.00	2026-07-05 10:01:31.108418+00
67	10	2	12.00	2026-07-05 10:01:31.108418+00
68	10	3	8.00	2026-07-05 10:01:31.108418+00
69	10	4	4.00	2026-07-05 10:01:31.108418+00
70	10	5	2.00	2026-07-05 10:01:31.108418+00
71	11	1	20.00	2026-07-05 10:01:31.108418+00
72	11	2	12.00	2026-07-05 10:01:31.108418+00
74	11	4	4.00	2026-07-05 10:01:31.108418+00
75	11	5	2.00	2026-07-05 10:01:31.108418+00
31	3	1	14.00	2026-07-05 10:01:31.108418+00
32	3	2	8.00	2026-07-05 10:01:31.108418+00
36	4	1	18.00	2026-07-05 10:01:31.108418+00
37	4	2	10.00	2026-07-05 10:01:31.108418+00
41	5	1	6.00	2026-07-05 10:01:31.108418+00
42	5	2	12.00	2026-07-05 10:01:31.108418+00
46	6	1	20.00	2026-07-05 10:01:31.108418+00
51	7	1	11.00	2026-07-05 10:01:31.108418+00
53	7	3	5.00	2026-07-05 10:01:31.108418+00
56	8	1	16.00	2026-07-05 10:01:31.108418+00
62	9	2	3.00	2026-07-05 10:01:31.108418+00
66	10	1	19.00	2026-07-05 10:01:31.108418+00
73	11	3	7.00	2026-07-05 10:01:31.108418+00

\.

COPY "leave_types" FROM stdin;
1	Privilege Leave	20.00	1.67	#2563EB	["Casual Leave"]	2026-06-05 05:58:33.633165+00
2	Sick Leave	12.00	1.00	#DC2626	[]	2026-06-05 05:58:33.633165+00
3	Casual Leave	8.00	0.67	#D97706	["Privilege Leave"]	2026-06-05 05:58:33.633165+00
4	Restricted Holidays	4.00	0.00	#7C3AED	[]	2026-06-05 05:58:33.633165+00
5	Special Holidays	2.00	0.00	#059669	[]	2026-06-05 05:58:33.633165+00

\.

COPY "user" FROM stdin;
1	Sunil yadav	sunil09623@gmail.com	f	\N	2026-07-05 10:14:44.09543+00	2026-07-05 10:14:44.09543+00
2	Sunil Yadav	codeitinfotech@gmail.com	f	\N	2026-07-05 10:14:44.09543+00	2026-07-05 10:14:44.09543+00

\.

COPY "account" FROM stdin;
v1-1	1	credential	1	\N	\N	\N	\N	\N	\N	$argon2id$v=19$m=65536,t=3,p=4$aek9Ks1KOgqvDw4l/p+SJw$U9wULuvO3zezImn2a9U9OodR+zTcEEhz9uK5T7DJ7gg	2026-07-05 10:14:44.09543+00	2026-07-05 10:14:44.09543+00
v1-2	2	credential	2	\N	\N	\N	\N	\N	\N	$argon2id$v=19$m=65536,t=3,p=4$qd1lUZAgTRh39Nedrgq2jw$DXPVVhsBNK9+0/k3us7A7Gnu0B8xnImaWc41TkPJHz8	2026-07-05 10:14:44.09543+00	2026-07-05 10:14:44.09543+00

\.
