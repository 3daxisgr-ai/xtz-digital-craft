import metlenLogo from "@/assets/metlen-logo.svg.asset.json";
import hotemediaLogo from "@/assets/hotemedia-logo.svg.asset.json";
import saridisBanner from "@/assets/saridis-mounted-component-banner.webp.asset.json";
import saridisLogo from "@/assets/saridis-logo.png.asset.json";
import saridis1829 from "@/assets/saridis-component-1829.webp.asset.json";
import saridis1830 from "@/assets/saridis-component-1830.webp.asset.json";
import saridis1831 from "@/assets/saridis-component-1831.webp.asset.json";
import saridis1832 from "@/assets/saridis-component-1832.webp.asset.json";
import saridis1833 from "@/assets/saridis-component-1833.webp.asset.json";
import saridis1835 from "@/assets/saridis-component-1835.webp.asset.json";
import saridis1836 from "@/assets/saridis-component-1836.webp.asset.json";
import saridis1838 from "@/assets/saridis-component-1838.webp.asset.json";
import saridis1826 from "@/assets/saridis-component-1826.webp.asset.json";
import saridis1828 from "@/assets/saridis-component-1828.webp.asset.json";
import cosmos1563 from "@/assets/hotemedia-cosmos-1563.jpg.asset.json";
import cosmos1562 from "@/assets/hotemedia-cosmos-1562.jpg.asset.json";
import cosmos1561 from "@/assets/hotemedia-cosmos-1561.jpg.asset.json";
import cosmos1560 from "@/assets/hotemedia-cosmos-1560.jpg.asset.json";
import cosmos1559 from "@/assets/hotemedia-cosmos-1559.jpg.asset.json";
import kartvolanLogo from "@/assets/kartvolan-logo.png.asset.json";
import thecutmanLogo from "@/assets/thecutman-logo.png.asset.json";
import iegroupLogo from "@/assets/iegroup-logo.png.asset.json";

export type Bi = { EN: string; GR: string };

/** A photograph of completed work. Use only TOREO's own, unedited photos. */
export interface ProjectPhoto {
  src: string;
  alt: Bi;
}

/**
 * A completed project with a partner. Group every photo of the same project
 * here — add a new project by appending another entry to `projects`.
 */
export interface ClientProject {
  id: string;
  title: Bi;
  description: Bi;
  work: Bi; // what TOREO made — confirmed by the owner only
  cover?: ProjectPhoto; // optional owner-selected banner without reordering the gallery
  photos: ProjectPhoto[]; // first photo is the default cover
}

/**
 * Selected collaborations. Add a new company by appending an entry here —
 * the section and modal render entirely from this data.
 * Only use confirmed information; never invent project scope.
 * Banner rule: use TOREO's own project photo when available; otherwise use
 * the official logo with imageFit "contain". Never use partner marketing photos.
 */
export interface Client {
  id: string;
  name: string;
  logo: string | null; // null → typographic wordmark (no fabricated logo)
  /** "dark" for white-on-black logos (keeps their original look instead of a white plate). */
  plate?: "dark";
  location?: Bi;
  image: string | null; // null → clean logo placeholder
  /** "contain" shows a logo banner whole on a light plate, or a dark plate when plate is "dark". */
  imageFit?: "contain";
  imageAlt?: Bi; // describes the TOREO project photo or official partner logo
  imageCredit: string; // official logo source; empty for TOREO's own photographs
  website: string;
  category: Bi;
  label: Bi;
  description: Bi;
  delivered: Bi;
  services: Bi[];
  status: Bi | null;
  projects?: ClientProject[];
}

export const CLIENTS: Client[] = [
  {
    id: "metlen",
    name: "METLEN Energy & Metals",
    logo: metlenLogo.url,
    image: metlenLogo.url,
    imageFit: "contain",
    imageAlt: { EN: "METLEN logo", GR: "Λογότυπο METLEN" },
    imageCredit: "Logo: metlen.com",
    website: "https://www.metlen.com/",
    category: { EN: "Energy & Metals", GR: "Ενέργεια & Μέταλλα" },
    label: { EN: "Industrial Collaboration", GR: "Βιομηχανική συνεργασία" },
    description: {
      EN: "TOREO collaborated with METLEN on the manufacture of galvanized angle brackets used for mounting solar panels.",
      GR: "Η TOREO συνεργάστηκε με τη METLEN στην κατασκευή γαλβανιζέ γωνιών για την τοποθέτηση φωτοβολταϊκών πάνελ.",
    },
    delivered: {
      EN: "Galvanized angle brackets for solar panel installation.",
      GR: "Γαλβανιζέ γωνίες για την τοποθέτηση φωτοβολταϊκών πάνελ.",
    },
    services: [
      { EN: "Custom manufacturing", GR: "Εξατομικευμένη κατασκευή" },
      { EN: "Production of custom components", GR: "Παραγωγή εξατομικευμένων εξαρτημάτων" },
      { EN: "Solar panel mounting parts", GR: "Εξαρτήματα στήριξης φωτοβολταϊκών" },
    ],
    status: null,
  },
  {
    id: "saridis",
    name: "SARIDIS",
    logo: saridisLogo.url,
    image: saridisBanner.url,
    imageAlt: { EN: "Custom component installed in a SARIDIS refrigeration unit", GR: "Εξειδικευμένο εξάρτημα τοποθετημένο σε ψυκτική μονάδα SARIDIS" },
    imageCredit: "",
    website: "https://saridis.gr/",
    location: { EN: "Kavallari, Thessaloniki, Greece", GR: "Καβαλλάρι, Θεσσαλονίκη, Ελλάδα" },
    category: { EN: "Professional Equipment", GR: "Επαγγελματικός εξοπλισμός" },
    label: { EN: "Design & 3D Printing Collaboration", GR: "Συνεργασία σχεδιασμού & 3D εκτύπωσης" },
    description: {
      EN: "TOREO collaborated with SARIDIS on the design and 3D printing of custom components for refrigeration units.",
      GR: "Συνεργασία με τη SARIDIS για τον σχεδιασμό και την κατασκευή εξειδικευμένων εξαρτημάτων μέσω τρισδιάστατης εκτύπωσης για ψυκτικές μονάδες.",
    },
    delivered: {
      EN: "Custom 3D-printed components for refrigeration units.",
      GR: "Εξειδικευμένα εξαρτήματα τρισδιάστατης εκτύπωσης για ψυκτικές μονάδες.",
    },
    services: [
      { EN: "Component design", GR: "Σχεδιασμός εξαρτημάτων" },
      { EN: "3D printing", GR: "Τρισδιάστατη εκτύπωση" },
    ],
    status: null,
    projects: [
      {
        id: "refrigeration-components",
        cover: { src: saridisBanner.url, alt: { EN: "Custom component installed in a SARIDIS refrigeration unit", GR: "Εξειδικευμένο εξάρτημα τοποθετημένο σε ψυκτική μονάδα SARIDIS" } },
        title: { EN: "Custom components for refrigeration units", GR: "Εξειδικευμένα εξαρτήματα για ψυκτικές μονάδες" },
        description: {
          EN: "TOREO collaborated with SARIDIS on the design and 3D printing of custom components for refrigeration units.",
          GR: "Συνεργασία με τη SARIDIS για τον σχεδιασμό και την κατασκευή εξειδικευμένων εξαρτημάτων μέσω τρισδιάστατης εκτύπωσης για ψυκτικές μονάδες.",
        },
        work: {
          EN: "Custom 3D-printed components for refrigeration units.",
          GR: "Εξειδικευμένα εξαρτήματα τρισδιάστατης εκτύπωσης για ψυκτικές μονάδες.",
        },
        photos: [
          { src: saridis1829.url, alt: { EN: "SARIDIS refrigeration unit — component detail 1", GR: "Ψυκτική μονάδα SARIDIS — λεπτομέρεια εξαρτήματος 1" } },
          { src: saridis1830.url, alt: { EN: "SARIDIS refrigeration unit — component detail 2", GR: "Ψυκτική μονάδα SARIDIS — λεπτομέρεια εξαρτήματος 2" } },
          { src: saridis1831.url, alt: { EN: "SARIDIS refrigeration unit — component detail 3", GR: "Ψυκτική μονάδα SARIDIS — λεπτομέρεια εξαρτήματος 3" } },
          { src: saridis1832.url, alt: { EN: "SARIDIS refrigeration unit — component detail 4", GR: "Ψυκτική μονάδα SARIDIS — λεπτομέρεια εξαρτήματος 4" } },
          { src: saridis1833.url, alt: { EN: "SARIDIS refrigeration unit — component detail 5", GR: "Ψυκτική μονάδα SARIDIS — λεπτομέρεια εξαρτήματος 5" } },
          { src: saridis1835.url, alt: { EN: "SARIDIS refrigeration unit — component detail 6", GR: "Ψυκτική μονάδα SARIDIS — λεπτομέρεια εξαρτήματος 6" } },
          { src: saridis1836.url, alt: { EN: "SARIDIS refrigeration unit — component detail 7", GR: "Ψυκτική μονάδα SARIDIS — λεπτομέρεια εξαρτήματος 7" } },
          { src: saridis1838.url, alt: { EN: "SARIDIS refrigeration unit — component detail 8", GR: "Ψυκτική μονάδα SARIDIS — λεπτομέρεια εξαρτήματος 8" } },
          { src: saridis1826.url, alt: { EN: "SARIDIS refrigeration unit — component detail 9", GR: "Ψυκτική μονάδα SARIDIS — λεπτομέρεια εξαρτήματος 9" } },
          { src: saridis1828.url, alt: { EN: "SARIDIS refrigeration unit — component detail 10", GR: "Ψυκτική μονάδα SARIDIS — λεπτομέρεια εξαρτήματος 10" } },
        ],
      },
    ],
  },
  {
    id: "hotemedia",
    name: "HOTEMEDIA",
    logo: hotemediaLogo.url,
    image: cosmos1563.url,
    imageAlt: { EN: "Ceiling-suspended four-screen TV stand at Cosmos", GR: "Κρεμαστή βάση τεσσάρων οθονών στο Cosmos" },
    imageCredit: "",
    website: "https://hotemedia.gr/",
    category: { EN: "Technology & Commercial", GR: "Τεχνολογία & Εμπορικές λύσεις" },
    label: { EN: "Technology & Commercial Solutions", GR: "Τεχνολογία & Εμπορικές λύσεις" },
    description: {
      EN: "TOREO collaborated with HOTEMEDIA on the manufacture of TV stands for the Cosmos shopping center.",
      GR: "Η TOREO συνεργάστηκε με τη HOTEMEDIA στην κατασκευή βάσεων τηλεοράσεων για το εμπορικό κέντρο Cosmos.",
    },
    delivered: {
      EN: "TV stands for the Cosmos shopping center.",
      GR: "Βάσεις τηλεοράσεων για το εμπορικό κέντρο Cosmos.",
    },
    services: [
      { EN: "Custom manufacturing", GR: "Εξατομικευμένη κατασκευή" },
      { EN: "TV stands", GR: "Βάσεις τηλεοράσεων" },
    ],
    status: null,
    projects: [
      {
        id: "cosmos-tv-stands",
        title: { EN: "TV stands — Cosmos shopping center", GR: "Βάσεις τηλεοράσεων — Εμπορικό κέντρο Cosmos" },
        description: {
          EN: "TOREO manufactured the metal skeleton and frame for the TV stands of the Cosmos shopping center, in collaboration with HOTEMEDIA.",
          GR: "Η TOREO κατασκεύασε τον μεταλλικό σκελετό και το πλαίσιο για τις βάσεις τηλεοράσεων του εμπορικού κέντρου Cosmos, σε συνεργασία με τη HOTEMEDIA.",
        },
        work: { EN: "Metal skeleton – frame.", GR: "Μεταλλικός σκελετός – πλαίσιο." },
        photos: [
          { src: cosmos1563.url, alt: { EN: "Ceiling-suspended four-screen TV stand at Cosmos", GR: "Κρεμαστή βάση τεσσάρων οθονών στο Cosmos" } },
          { src: cosmos1562.url, alt: { EN: "Ceiling-suspended TV stand, view along the walkway", GR: "Κρεμαστή βάση οθονών, θέα από τον διάδρομο" } },
          { src: cosmos1561.url, alt: { EN: "Framed TV screen mounted on a column", GR: "Οθόνη σε πλαίσιο πάνω σε κολόνα" } },
          { src: cosmos1560.url, alt: { EN: "Two framed screens on a column in the food court", GR: "Δύο οθόνες σε πλαίσιο σε κολόνα του χώρου εστίασης" } },
          { src: cosmos1559.url, alt: { EN: "Framed screens on a column, side view", GR: "Οθόνες σε πλαίσιο σε κολόνα, πλάγια όψη" } },
        ],
      },
    ],
  },
  {
    id: "iegroup",
    name: "Intelligent Entertainment",
    logo: iegroupLogo.url,
    // No project photo yet: the official logo doubles as the banner.
    image: iegroupLogo.url,
    imageFit: "contain",
    imageAlt: { EN: "Intelligent Entertainment logo", GR: "Λογότυπο Intelligent Entertainment" },
    imageCredit: "Logo: iegroup.gr",
    website: "https://www.iegroup.gr/",
    location: { EN: "Thessaloniki, Greece", GR: "Θεσσαλονίκη, Ελλάδα" },
    category: { EN: "Entertainment & Leisure", GR: "Ψυχαγωγία & Αναψυχή" },
    label: { EN: "Metal Fabrication Collaboration", GR: "Συνεργασία μεταλλικών κατασκευών" },
    description: {
      EN: "We collaborated with Intelligent Entertainment on the metal fabrication of two entertainment installations: the Escape Arcade and the Bird Cage.",
      GR: "Συνεργαστήκαμε με την Intelligent Entertainment στις μεταλλικές κατασκευές για δύο εγκαταστάσεις ψυχαγωγίας: το Escape Arcade και το Bird Cage.",
    },
    delivered: {
      EN: "Laser-cut and bent metal parts for the Escape Arcade, and a large custom metal cage (Bird Cage).",
      GR: "Μεταλλικά εξαρτήματα από κοπή laser και διαμόρφωση για το Escape Arcade, και ένα μεγάλο εξατομικευμένο μεταλλικό κλουβί (Bird Cage).",
    },
    services: [
      { EN: "Laser cutting", GR: "Κοπή laser" },
      { EN: "Sheet metal bending", GR: "Διαμόρφωση λαμαρίνας" },
      { EN: "Custom metal fabrication", GR: "Εξατομικευμένη μεταλλική κατασκευή" },
    ],
    status: null,
  },
  {
    id: "kartvolan",
    name: "Kart Volan",
    logo: kartvolanLogo.url,
    image: kartvolanLogo.url,
    imageFit: "contain",
    imageAlt: { EN: "Kart Volan logo", GR: "Λογότυπο Kart Volan" },
    imageCredit: "Logo: kartvolan.gr",
    website: "https://kartvolan.gr/",
    location: { EN: "Lagadas, Thessaloniki, Greece", GR: "Λαγκαδάς, Θεσσαλονίκη, Ελλάδα" },
    category: { EN: "Karting & Motorsport", GR: "Karting & Μηχανοκίνητος αθλητισμός" },
    label: { EN: "Custom Production Collaboration", GR: "Συνεργασία εξατομικευμένης παραγωγής" },
    description: {
      EN: "We collaborated with Kart Volan on the production of more than 50 custom karting Nassau Panels (front number plates), the panels mounted on karts that display the racing numbers.",
      GR: "Συνεργαστήκαμε με την Kart Volan στην παραγωγή περισσότερων από 50 εξατομικευμένων Nassau Panels για καρτ (μπροστινές πινακίδες αριθμού), δηλαδή των πάνελ που τοποθετούνται στα καρτ και εμφανίζουν τον αριθμό αγώνα.",
    },
    delivered: {
      EN: "More than 50 custom Nassau Panels — the front panels mounted on the karts that display the racing numbers.",
      GR: "Περισσότερα από 50 εξατομικευμένα Nassau Panels — τα μπροστινά πάνελ των καρτ όπου εμφανίζεται ο αριθμός αγώνα.",
    },
    services: [
      { EN: "Custom manufacturing", GR: "Εξατομικευμένη κατασκευή" },
      { EN: "Karting number panels", GR: "Πινακίδες αριθμού για καρτ" },
    ],
    status: null,
  },
  {
    id: "thecutman",
    name: "THE CUTMAN",
    // Clean redraw of the white lettering on The Cutman's own shop sign (owner-supplied photo).
    logo: thecutmanLogo.url,
    plate: "dark",
    image: thecutmanLogo.url,
    imageFit: "contain",
    imageAlt: { EN: "THE CUTMAN logo", GR: "Λογότυπο THE CUTMAN" },
    imageCredit: "",
    website: "",
    category: { EN: "Retail", GR: "Εμπορικό κατάστημα" },
    label: { EN: "Design & Fabrication Collaboration", GR: "Συνεργασία σχεδιασμού & κατασκευής" },
    description: {
      EN: "We collaborated with The Cutman on the design and fabrication of three custom metal shelves.",
      GR: "Συνεργαστήκαμε με το The Cutman στον σχεδιασμό και την κατασκευή τριών εξατομικευμένων μεταλλικών ραφιών.",
    },
    delivered: {
      EN: "Three custom metal shelves, designed and fabricated by TOREO.",
      GR: "Τρία εξατομικευμένα μεταλλικά ράφια, σχεδιασμένα και κατασκευασμένα από την TOREO.",
    },
    services: [
      { EN: "Design", GR: "Σχεδιασμός" },
      { EN: "Custom metal fabrication", GR: "Εξατομικευμένη μεταλλική κατασκευή" },
    ],
    status: null,
  },
];
