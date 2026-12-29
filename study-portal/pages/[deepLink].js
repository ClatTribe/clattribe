
const MAP = {
  // student sections
  pyqs: "pyqconcept",
  mocks: "mocks",
  sectionals: "sectional-tests",
  classes: "batch-wise", 
  videos: "prv",
  recordings: "lvr",
  vault: "mistakevault",
  review: "reviewhub",
  performance: "performance",
  doubts: "dbts",
  dsb: "dsbchallenge",
  plan: "studyplan",
  dashboard: "dashboard",
  ebooks: "pdfs",
  connect: "connect",
  forms: "myforms",
  "make-test": "make-test",
};

export async function getServerSideProps(context) {
  const raw = String(context.params?.deepLink || "").toLowerCase();
  const slug = MAP[raw];
  if (!slug) return { notFound: true };
  return {
    redirect: { destination: "/?p=" + encodeURIComponent(slug), permanent: false },
  };
}

export default function DeepLink() {
  return null;
}
