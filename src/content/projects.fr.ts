import type { Project } from "./types";

// Même ordre que projects.en.ts : le premier projet est la carte « À la une ».
export const projectsFr: Project[] = [
  {
    slug: "revzone-car-rental-app",
    short: "RevZone",
    visual: "mobile",
    covers: [
      "/projects/revzone-car-rental-app/light/1.png",
      "/projects/revzone-car-rental-app/light/2.png",
      "/projects/revzone-car-rental-app/light/3.png",
      "/projects/revzone-car-rental-app/light/4.png",
    ],
    coverWide: "/projects/revzone-car-rental-app/light/wide.png",
    coversLightTheme: [
      "/projects/revzone-car-rental-app/dark/1.png",
      "/projects/revzone-car-rental-app/dark/2.png",
      "/projects/revzone-car-rental-app/dark/3.png",
      "/projects/revzone-car-rental-app/dark/4.png",
    ],
    coverWideLightTheme: "/projects/revzone-car-rental-app/dark/wide.png",
    poster: true,
    period: "2025 – 2026",
    title: "RevZone : location de voitures entre particuliers",
    category: "Application mobile · Sécurité",
    description:
      "Une application React Native pour louer la voiture d'un particulier au Maroc, avec une API Node.js sécurisée dès la conception.",
    stack: ["React Native", "Expo", "Node.js", "Express", "MongoDB", "JWT"],
    link: "https://github.com/adnane-amrs/REVZONE_MOBILE",
    details: {
      type: "Projet de Master · Full-stack",
      context:
        "RevZone fonctionne comme un Airbnb de la voiture. Les propriétaires publient leur voiture avec photos, prix par jour et jours disponibles ; les locataires cherchent par ville et par dates, envoient une demande de réservation, échangent avec le propriétaire puis laissent un avis. Le projet est né dans le module Sécurité des applications web et mobiles avancées de mon Master, sous forme de réseau social pour passionnés d'automobile, avant d'être reconstruit en plateforme de location en conservant et en étendant le travail de sécurité.",
      objectives: [
        "Permettre à chacun de passer du mode locataire au mode propriétaire dans la même application.",
        "Couvrir tout le parcours de location : recherche, demandes, messagerie, trajets et avis.",
        "Intégrer la sécurité dès le départ, avec un modèle de menaces STRIDE et des règles métier côté serveur.",
      ],
      steps: [
        {
          title: "Application mobile",
          text: "React Native 0.79 avec Expo SDK 53, navigation par fichiers avec expo-router, stores Zustand et animations Reanimated 3, en thème clair et sombre, sans bibliothèque d'interface.",
        },
        {
          title: "API REST",
          text: "Node.js et Express 5 avec Mongoose sur MongoDB Atlas. Les photos partent vers Cloudinary par upload signé et l'activité des utilisateurs est journalisée avec Winston.",
        },
        {
          title: "Moteur de réservation",
          text: "Les réservations passent de en attente à acceptée, en cours puis terminée au fil des dates. Les chevauchements avec les réservations acceptées et les jours bloqués sont vérifiés à la demande et à nouveau à l'acceptation.",
        },
        {
          title: "Sécurité",
          text: "Authentification JWT avec bcrypt, contrôle d'accès par rôle, limitation de débit, validation qui bloque l'injection NoSQL, et prix toujours calculés par le serveur, jamais repris du client.",
        },
      ],
      highlights: [
        "Place de marché à deux faces : mode locataire, mode propriétaire et tableau de bord admin.",
        "Modèle de menaces STRIDE avec une parade pour chaque menace.",
        "Vérification du permis de conduire, stocké en privé et ouvert uniquement via des URL signées.",
      ],
    },
  },
  {
    slug: "document-extraction-tms",
    short: "Extraction TMS",
    visual: "detection",
    covers: [
      "/projects/document-extraction-tms/light/1.png",
      "/projects/document-extraction-tms/light/2.png",
      "/projects/document-extraction-tms/light/3.png",
      "/projects/document-extraction-tms/light/4.png",
    ],
    coversLightTheme: [
      "/projects/document-extraction-tms/dark/1.png",
      "/projects/document-extraction-tms/dark/2.png",
      "/projects/document-extraction-tms/dark/3.png",
      "/projects/document-extraction-tms/dark/4.png",
    ],
    poster: true,
    period: "2025 – 2026",
    title: "Extraction & structuration de données administratives (TMS)",
    category: "Vision par ordinateur",
    description:
      "Un système intelligent d'extraction de données à partir de documents administratifs marocains pour un TMS.",
    stack: ["Python", "OpenCV", "YOLOv11", "Tesseract OCR"],
    details: {
      type: "Projet académique",
      context:
        "Les entreprises de transport traitent un flux constant de documents administratifs marocains dont les informations doivent être saisies à la main dans leur système de gestion du transport (TMS). Ce projet remplace cette saisie manuelle par un pipeline de vision par ordinateur qui lit chaque document et renvoie ses données sous forme de champs structurés, prêts à être enregistrés dans le TMS.",
      objectives: [
        "Localiser automatiquement les zones d'information clés sur les documents administratifs scannés.",
        "Lire le texte de chaque zone de manière fiable, malgré la qualité des scans et la variété des mises en page.",
        "Transformer le résultat en enregistrements structurés directement exploitables par le TMS.",
      ],
      steps: [
        {
          title: "Pré-traitement",
          text: "Les scans sont nettoyés avec OpenCV (redimensionnement, débruitage, redressement et seuillage), pour que chaque document arrive au modèle dans un format homogène.",
        },
        {
          title: "Détection des zones",
          text: "Un modèle YOLOv11 fine-tuné sur les documents cibles détecte et découpe chaque champ d'intérêt.",
        },
        {
          title: "Reconnaissance du texte",
          text: "Tesseract OCR lit le texte de chaque zone détectée plutôt que la page entière, ce qui garde un résultat ciblé et propre.",
        },
        {
          title: "Structuration",
          text: "Les valeurs reconnues sont associées à des champs nommés et assemblées en un enregistrement structuré pour le TMS.",
        },
      ],
      highlights: [
        "Flux de bout en bout, de l'image scannée à l'enregistrement structuré.",
        "Associe détection par deep learning (YOLO) et OCR classique (Tesseract).",
        "Conçu autour de vrais documents administratifs marocains.",
      ],
    },
  },
  {
    slug: "document-classification-nlp",
    short: "Classification de documents",
    visual: "classification",
    covers: [
      "/projects/document-classification-nlp/light/1.png",
      "/projects/document-classification-nlp/light/2.png",
      "/projects/document-classification-nlp/light/3.png",
      "/projects/document-classification-nlp/light/4.png",
    ],
    coversLightTheme: [
      "/projects/document-classification-nlp/dark/1.png",
      "/projects/document-classification-nlp/dark/2.png",
      "/projects/document-classification-nlp/dark/3.png",
      "/projects/document-classification-nlp/dark/4.png",
    ],
    poster: true,
    period: "2025 – 2026",
    title: "Classification intelligente de documents",
    category: "NLP",
    description: "Une solution de bout en bout pour classifier et organiser automatiquement des documents PDF/TXT.",
    stack: ["Python", "CNN 1D", "Scikit-learn", "Gradio", "PyPDF"],
    link: "https://github.com/adnane-amrs/Document-Classification-NLP",
    details: {
      type: "Projet académique · Open source",
      context:
        "Les documents entrants arrivent généralement au même endroit et doivent être ouverts, lus et classés à la main. Ce projet automatise ce tri : il lit les fichiers PDF et TXT, prédit leur catégorie grâce à un réseau de neurones et les organise en conséquence, le tout via une interface web simple.",
      objectives: [
        "Extraire un texte exploitable des fichiers PDF comme des fichiers texte.",
        "Classer chaque document dans la bonne catégorie grâce à un modèle de deep learning.",
        "Rendre le pipeline utilisable par des non-techniciens grâce à une interface web.",
      ],
      steps: [
        {
          title: "Ingestion",
          text: "Les PDF sont analysés avec PyPDF et les fichiers TXT lus directement, ce qui produit le texte brut de chaque document.",
        },
        {
          title: "Pré-traitement",
          text: "Le texte est nettoyé, tokenisé et transformé en séquences exploitables par le modèle, avec Scikit-learn pour la préparation des données et l'évaluation.",
        },
        {
          title: "Classification",
          text: "Un réseau de neurones convolutif 1D apprend les motifs des séquences de texte et prédit la catégorie de chaque document.",
        },
        {
          title: "Interface & classement",
          text: "Une application Gradio permet de déposer des documents, de voir la classe prédite et de les organiser automatiquement.",
        },
      ],
      highlights: [
        "Pipeline complet : des fichiers bruts aux dossiers organisés.",
        "Démo Gradio interactive pour les utilisateurs non techniques.",
        "Code source disponible sur GitHub.",
      ],
    },
  },
  {
    slug: "dbt-snowflake-airflow-pipeline",
    short: "dbt + Snowflake",
    visual: "airflow",
    covers: [
      "/projects/dbt-snowflake-airflow-pipeline/light/1.png",
      "/projects/dbt-snowflake-airflow-pipeline/light/2.png",
      "/projects/dbt-snowflake-airflow-pipeline/light/3.png",
      "/projects/dbt-snowflake-airflow-pipeline/light/4.png",
    ],
    coversLightTheme: [
      "/projects/dbt-snowflake-airflow-pipeline/dark/1.png",
      "/projects/dbt-snowflake-airflow-pipeline/dark/2.png",
      "/projects/dbt-snowflake-airflow-pipeline/dark/3.png",
      "/projects/dbt-snowflake-airflow-pipeline/dark/4.png",
    ],
    poster: true,
    period: "2026",
    title: "Pipeline dbt + Snowflake orchestré avec Airflow",
    category: "Ingénierie data",
    description: "Un pipeline dbt en couches sur Snowflake, construit et testé chaque jour par un DAG Airflow sous Docker.",
    stack: ["Snowflake", "dbt", "Airflow", "Docker", "Python"],
    link: "https://github.com/adnane-amrs/data-engineering-dbt-snowflake-airflow-project",
    details: {
      type: "Projet personnel",
      context:
        "Les données brutes de commandes sont stockées dans Snowflake et doivent devenir des tables fiables et documentées pour l'analyse. Ce projet construit un pipeline dbt en couches, des sources déclarées aux modèles de staging jusqu'à un mart de chiffre d'affaires quotidien, puis le confie à Apache Airflow pour qu'il s'exécute et soit testé automatiquement chaque jour.",
      objectives: [
        "Déclarer les tables brutes de Snowflake comme sources dbt.",
        "Construire des modèles de staging et un premier mart métier, couverts par des tests.",
        "Exécuter tout le pipeline chaque jour, isolé dans Docker.",
      ],
      steps: [
        {
          title: "Sources",
          text: "Les tables brutes des commandes et des lignes de commande sont déclarées dans sources.yml, pour que chaque modèle y remonte dans le graphe de lignage.",
        },
        {
          title: "Modèles",
          text: "Les modèles de staging nettoient les tables brutes et alimentent le mart fct_daily_order_revenue, couvert par des tests dbt et documenté avec dbt docs.",
        },
        {
          title: "Orchestration",
          text: "Un DAG Airflow 2.10 lance dbt run puis dbt test chaque jour ; Airflow et sa base de métadonnées Postgres démarrent avec Docker Compose.",
        },
        {
          title: "Isolation",
          text: "dbt a son propre environnement virtuel dans l'image Airflow, et les identifiants Snowflake viennent de variables d'environnement jamais commitées.",
        },
      ],
      highlights: [
        "DAG quotidien : dbt run → dbt test, tous deux au vert.",
        "Lignage des sources brutes jusqu'au mart de chiffre d'affaires.",
        "Identifiants hors de Git grâce aux fichiers d'environnement et à un profil dbt dédié à Docker.",
      ],
    },
  },
  {
    slug: "dbt-duckdb-job-postings",
    short: "dbt + DuckDB",
    visual: "sql",
    covers: [
      "/projects/dbt-duckdb-job-postings/light/1.png",
      "/projects/dbt-duckdb-job-postings/light/2.png",
      "/projects/dbt-duckdb-job-postings/light/3.png",
      "/projects/dbt-duckdb-job-postings/light/4.png",
    ],
    coversLightTheme: [
      "/projects/dbt-duckdb-job-postings/dark/1.png",
      "/projects/dbt-duckdb-job-postings/dark/2.png",
      "/projects/dbt-duckdb-job-postings/dark/3.png",
      "/projects/dbt-duckdb-job-postings/dark/4.png",
    ],
    poster: true,
    period: "2026",
    title: "Analyse d'offres d'emploi avec dbt & DuckDB",
    category: "Analytics engineering",
    description:
      "De l'analytics engineering sur environ 843 000 offres d'emploi brutes, modélisées avec dbt directement depuis des fichiers Parquet via DuckDB.",
    stack: ["dbt", "DuckDB", "Parquet", "Python", "uv"],
    link: "https://github.com/adnane-amrs/dbt-duckdb-pipeline",
    details: {
      type: "Projet personnel",
      context:
        "Le jeu de données couvre 12 mois d'offres d'emploi dans la data, environ 843 000 lignes, ainsi que les compétences citées dans chaque offre, environ 3,3 millions de lignes. Plutôt que de tout charger dans un serveur de base de données, dbt lit directement les fichiers Parquet bruts via DuckDB, une base analytique embarquée : tout le projet tourne sur un ordinateur portable, sans infrastructure à gérer.",
      objectives: [
        "Interroger directement des fichiers Parquet bruts, sans serveur de base de données.",
        "Nettoyer les offres et écarter les lignes en erreur de collecte.",
        "Préparer des marts sur les compétences recherchées, le télétravail et l'évolution des offres.",
      ],
      steps: [
        {
          title: "Téléchargement",
          text: "Un script Python télécharge les 12 fichiers Parquet mensuels et le fichier des compétences, environ 85 Mo, en ignorant ceux déjà présents.",
        },
        {
          title: "Environnement",
          text: "uv gère Python 3.13 et les dépendances, et le profil dbt pointe vers une base DuckDB locale.",
        },
        {
          title: "Modélisation",
          text: "La vue job_posting sélectionne les champs principaux de tous les fichiers mensuels et retire les quelque 151 000 lignes en erreur de collecte.",
        },
        {
          title: "Requêtes",
          text: "Les résultats s'interrogent avec le CLI DuckDB, par exemple pour compter les offres par terme de recherche.",
        },
      ],
      highlights: [
        "Stack sans infrastructure : dbt lit le Parquet via DuckDB.",
        "Construit sur le moteur Fusion de dbt (v2).",
        "Feuille de route claire vers le staging, les tests et les marts.",
      ],
    },
  },
  {
    slug: "dbt-databricks-pipeline",
    short: "dbt + Databricks",
    visual: "lineage",
    covers: [
      "/projects/dbt-databricks-pipeline/light/1.png",
      "/projects/dbt-databricks-pipeline/light/2.png",
      "/projects/dbt-databricks-pipeline/light/3.png",
      "/projects/dbt-databricks-pipeline/light/4.png",
    ],
    coversLightTheme: [
      "/projects/dbt-databricks-pipeline/dark/1.png",
      "/projects/dbt-databricks-pipeline/dark/2.png",
      "/projects/dbt-databricks-pipeline/dark/3.png",
      "/projects/dbt-databricks-pipeline/dark/4.png",
    ],
    poster: true,
    period: "2026",
    title: "Pipeline d'offres d'emploi avec dbt et Databricks",
    category: "Ingénierie data",
    description:
      "Un projet dbt sur Databricks qui transforme des offres d'emploi collectées en modèles de staging propres et documentés, environ 692 000 lignes.",
    stack: ["dbt", "Databricks", "Unity Catalog", "SQL", "Jinja", "Python", "uv"],
    link: "https://github.com/adnane-amrs/dbt-databricks-pipeline",
    details: {
      type: "Projet personnel",
      context:
        "Les offres d'emploi collectées et les compétences qui en sont extraites sont stockées dans des tables brutes d'un catalogue Databricks. Ce projet les lit comme sources dbt et construit une couche de staging sur un SQL warehouse Databricks : noms de colonnes cohérents, textes nettoyés, salaires et avantages transformés en colonnes structurées, et lignes signalées en erreur par le scraper retirées. Des catalogues raw, dev et prod séparés isolent le développement de la production.",
      objectives: [
        "Lire les offres et les compétences brutes depuis Databricks comme sources dbt documentées.",
        "Transformer les salaires et les avantages en texte libre en colonnes filtrables et agrégeables.",
        "Documenter chaque modèle et chaque colonne, avec les descriptions renvoyées dans Databricks.",
      ],
      steps: [
        {
          title: "Environnement",
          text: "uv gère Python 3.13 et dbt avec l'adaptateur dbt-databricks. Le profil dbt se connecte à un SQL warehouse Databricks avec Unity Catalog, et les identifiants restent hors du dépôt.",
        },
        {
          title: "Sources",
          text: "Les tables brutes des offres et des compétences sont déclarées comme sources dbt depuis le catalogue raw.",
        },
        {
          title: "Staging",
          text: "stg_job_postings retire les lignes signalées en erreur par le scraper (il en reste environ 692 000), nettoie les noms d'entreprise, enlève le préfixe 'via ' de la plateforme et renomme les colonnes. stg_job_skills garde une ligne par offre et par compétence.",
        },
        {
          title: "Parsing",
          text: "Des macros Jinja découpent le texte du salaire en minimum, maximum, moyenne, période de paie et devise, et une boucle Jinja transforme les avantages comme l'assurance santé ou les congés payés en indicateurs vrai/faux.",
        },
      ],
      highlights: [
        "Texte des salaires découpé en colonnes structurées grâce à des macros Jinja réutilisables.",
        "Descriptions des colonnes écrites dans Databricks comme commentaires de table (persist_docs).",
        "Couche de staging terminée ; les couches intermediate et marts sont les prochaines étapes.",
      ],
    },
  },
];
