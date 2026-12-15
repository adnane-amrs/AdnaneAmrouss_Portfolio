// Name of each tool (as written in the skills content) → its drawing in public/logos/tools.svg.
// SQL, ARIMA, CI/CD, XGBoost and Tesseract have no one-colour logo: they use a plain icon instead.
const LOGOS: Record<string, string> = {
  Python: "python",
  SQL: "sql",
  "PL/SQL": "sql",
  dbt: "dbt",
  Spark: "spark",
  PySpark: "spark",
  Kafka: "kafka",
  Airflow: "airflow",
  Kestra: "kestra",
  Snowflake: "snowflake",
  PostgreSQL: "postgresql",
  DuckDB: "duckdb",
  Hadoop: "hadoop",
  pandas: "pandas",
  NumPy: "numpy",
  Matplotlib: "matplotlib",
  Seaborn: "seaborn",
  "Scikit-learn": "scikit-learn",
  ARIMA: "arima",
  Prophet: "prophet",
  Jupyter: "jupyter",
  PyTorch: "pytorch",
  TensorFlow: "tensorflow",
  XGBoost: "xgboost",
  YOLO: "yolo",
  OpenCV: "opencv",
  "Tesseract OCR": "tesseract",
  Gradio: "gradio",
  Streamlit: "streamlit",
  JavaScript: "javascript",
  "React Native": "react",
  Expo: "expo",
  "Node.js": "nodejs",
  Express: "express",
  MongoDB: "mongodb",
  JWT: "jwt",
  Flutter: "flutter",
  Dart: "dart",
  WordPress: "wordpress",
  Git: "git",
  Docker: "docker",
  "Docker Compose": "docker",
  Azure: "azure",
  GCP: "gcp",
  Terraform: "terraform",
  "CI/CD": "cicd",
  MLflow: "mlflow",
  "Power BI": "power-bi",
  Tableau: "tableau",
  Metabase: "metabase",
  MySQL: "mysql",
  Oracle: "oracle",
};

/** A tool's logo in one colour: it takes the colour of the text around it. */
export function ToolLogo({ name, className }: { name: string; className?: string }) {
  const id = LOGOS[name];
  if (!id) return null;
  return (
    <svg className={className} fill="currentColor" aria-hidden>
      <use href={`/logos/tools.svg#${id}`} />
    </svg>
  );
}
