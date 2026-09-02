const fs = require('fs');
const path = require('path');

const pagesDir = path.join(__dirname, 'src', 'pages');

const replacements = {
  'ProduceVerifications.jsx': [
    { target: "import { produceVerifications } from '../data/mockData';", replace: "" },
    { target: "const [verifications, setVerifications] = useState(produceVerifications);", replace: "const [verifications, setVerifications] = useState([]);\n  // TODO: Fetch from API" },
  ],
  'FarmerOrders.jsx': [
    { target: "import { farmerOrders } from '../data/mockData';", replace: "" },
    { target: "const [orders, setOrders] = useState(farmerOrders);", replace: "const [orders, setOrders] = useState([]);\n  // TODO: Fetch from API" },
  ],
  'QualityInspection.jsx': [
    { target: "import { qualityChecks } from '../data/mockData';", replace: "" },
    { target: "const [inspections, setInspections] = useState(qualityChecks);", replace: "const [inspections, setInspections] = useState([]);\n  // TODO: Fetch from API" },
  ],
  'DemandForecast.jsx': [
    { target: "import { demandForecastData } from '../data/mockData';", replace: "" },
    { target: "const [forecast] = useState(demandForecastData.forecasts);", replace: "const [forecast] = useState([]);\n  // TODO: Fetch from API" },
    { target: "const [metrics] = useState(demandForecastData.metrics);", replace: "const [metrics] = useState({accuracy: '0%', topSurge: 'None', regionalAlerts: 0});" }
  ],
  'Notifications.jsx': [
    { target: "import { mockNotifications } from '../data/mockData';", replace: "" },
    { target: "const [notifications, setNotifications] = useState(mockNotifications);", replace: "const [notifications, setNotifications] = useState([]);\n  // TODO: Fetch from API" }
  ]
};

for (const [file, reps] of Object.entries(replacements)) {
  const filePath = path.join(pagesDir, file);
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf8');
    for (const r of reps) {
      content = content.replace(r.target, r.replace);
    }
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated ${file}`);
  }
}

const mockDataPath = path.join(__dirname, 'src', 'data', 'mockData.js');
if (fs.existsSync(mockDataPath)) {
  fs.unlinkSync(mockDataPath);
  console.log('Deleted mockData.js');
}
