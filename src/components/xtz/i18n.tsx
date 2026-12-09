import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "EN" | "GR";

type Dict = Record<string, string>;

const en: Dict = {
  // Navigation
  "nav.intro": "Home",
  "nav.capabilities": "Capabilities",
  "nav.process": "Process",
  "nav.work": "Work",
  "nav.faq": "FAQ",
  "nav.equipment": "Equipment",
  "nav.portfolio": "Portfolio",
  "nav.forum": "Forum",
  "nav.company": "Company",
  "nav.inquiry": "UPLOAD CAD & REQUEST A QUOTE",
  "nav.cta": "UPLOAD CAD & REQUEST A QUOTE",

  // Hero
  "intro.headline": "TOREO",
  "intro.sub": "​",
  "intro.scroll": "Scroll Down",
  "intro.xyz": "DESIGN· PROTOTYPE · MANUFACTURE· DELIVER",

  // Concept (what we do)
  "concept.kicker": "What we do",
  "concept.title": "We design, prototype and build real products.",
  "concept.body": "Send us your idea, sketch or CAD file. We design it, prototype it, and manufacture the final part.",
  "concept.cta": "UPLOAD CAD & REQUEST A QUOTE",

  // Capabilities
  "cap.kicker": "Capabilities",
  "cap.title": "Six things we do well.",
  "cap.body": "Click any capability to see materials, tolerances and how to send your files.",
  "cap.cta": "View capability",

  "cap.01.t": "Design & Development",
  "cap.01.d": "We turn ideas into manufacturable CAD.",
  "cap.02.t": "Fiber Laser Cutting",
  "cap.02.d": "Precision cuts in steel, aluminum and stainless.",
  "cap.03.t": "Sheet Metal Forming & Welding",
  "cap.03.d": "Bending, welding and assembly of metal parts.",
  "cap.04.t": "3D Printing",
  "cap.04.d": "Functional parts and small production runs.",
  "cap.05.t": "Design → Prototype",
  "cap.05.d": "From sketch to working prototype in days.",
  "cap.06.t": "Series Production with Partners",
  "cap.06.d": "Small and medium production runs — larger volumes coordinated through selected manufacturing partners when required.",

  // Chapters
  "ch.idea.k": "Step 1",
  "ch.idea.t": "Send us your idea.",
  "ch.idea.d": "A sketch, a photo, or a CAD file. If you don't have one, we'll help you make one.",
  "ch.design.k": "Step 2",
  "ch.design.t": "We design it.",
  "ch.design.d": "Our team turns your idea into a precise, manufacturable file.",
  "ch.proto.k": "Step 3",
  "ch.proto.t": "We prototype it.",
  "ch.proto.d": "Hold a working version in your hands within days — not months.",
  "ch.mfg.k": "Step 4",
  "ch.mfg.t": "We manufacture.",
  "ch.mfg.d": "Laser cutting, forming, welding, 3D printing — finished and shipped to you.",

  // Portfolio
  "portfolio.kicker": "Work",
  "portfolio.title": "Examples of products and parts built through the TOREO workflow.",

  // Process
  "process.kicker": "Process",
  "process.title": "How it works.",
  "p.idea.t": "Idea",
  "p.idea.d": "Send us a sketch, file or description.",
  "p.design.t": "Design",
  "p.design.d": "We engineer a manufacturable CAD file.",
  "p.proto.t": "Prototype",
  "p.proto.d": "Working sample, fast.",
  "p.mfg.t": "Manufacture",
  "p.mfg.d": "Laser, forming, welding, 3D printing.",
  "p.deliver.t": "Delivery",
  "p.deliver.d": "Finished parts shipped to you across Greece and the EU.",

  // Inquiry
  "inquiry.kicker": "Start a Project",
  "inquiry.title": "Tell us what you need.",
  "inquiry.intro": "Every inquiry is technically reviewed by our team and answered within one business day.",
  "f.name": "Name",
  "f.surname": "Surname",
  "f.email": "Email",
  "f.phone": "Phone",
  "f.company": "Company (optional)",
  "f.service": "Service",
  "f.material": "Material",
  "f.stage": "Project stage",
  "f.dimensions": "Dimensions",
  "f.quantity": "Quantity",
  "f.upload": "Upload files",
  "f.help1": "I'D LIKE A METAL FINISHING.",
  "f.help2": "I'd like help developing my idea.",
  "f.desc": "Project description",
  "f.desc.ph": "What is it for, where will it be used, when do you need it?",
  "f.submit": "Send",
  "f.sent": "Got it. Our team will reply within one business day.",
  "f.select": "Select…",
  "f.review": "Manual technical review · 1 business day",

  // Finale
  "finale.kicker": "Ready to build?",
  "finale.statement": "From concept to reality.",
  "finale.cta": "UPLOAD CAD & REQUEST A QUOTE",
  "finale.foot1": "© TOREO",
  "finale.foot2": "​",
  "finale.foot3": "DESIGN· PROTOTYPE · MANUFACTURE· DELIVER",

  // About section
  "about.tag": "ABOUT US",
  "about.kicker": "About TOREO",
  "about.title.l1": "A COMPLETE",
  "about.title.l2": "MANUFACTURING",
  "about.title.l3": "PARTNER.",
  "about.body": "Not just a laser shop. Not a print shop. A manufacturing partner taking projects from concept through prototype and finished part.",
  "about.specialize": "We specialize in",

  // How it works
  "how.tag": "HOW WE WORK",
  "how.kicker": "How We Work",
  "how.title": "Six steps from idea to delivery.",
  "how.s1.t": "Send us your idea",
  "how.s1.d": "Sketch, drawing, STEP file or description.",
  "how.s2.t": "We review the project",
  "how.s2.d": "We get in touch and discuss the best approach.",
  "how.s3.t": "Design & Engineering",
  "how.s3.d": "If needed, we create or optimize the design.",
  "how.s4.t": "Prototype & Validation",
  "how.s4.d": "We produce and verify the first version.",
  "how.s5.t": "Manufacturing",
  "how.s5.d": "Production begins using the right process and material.",
  "how.s6.t": "Delivery",
  "how.s6.d": "Your finished parts are shipped to you.",

  // Project CTA
  "cta.tag": "— / INQUIRY",
  "cta.kicker": "READY TO BEGIN?",
  "cta.title.l1": "HAVE A PROJECT",
  "cta.title.l2": "IN MIND?",
  "cta.lead": "START HERE.",
  "cta.body1": "Whether you have a drawing, an existing design or just an idea — we can help turn it into a real product.",
  "cta.body2": "From design and prototyping to manufacturing and series production, we are ready to help.",
  "cta.button": "UPLOAD CAD & REQUEST A QUOTE",

  // Capability page
  "capp.crumb.home": "Home",
  "capp.crumb.caps": "Capabilities",
  "capp.cta.quote": "UPLOAD CAD & REQUEST A QUOTE",
  "capp.cta.all": "All Capabilities",
  "capp.h.what": "What we do",
  "capp.h.materials": "Materials & Technologies",
  "capp.h.process": "Process Overview",
  "capp.h.apps": "Applications",
  "capp.h.related": "Related Capabilities",
  "capp.step": "STEP",
  "capp.ready1": "Ready to build with",
  "capp.ready.body": "Send your files or a brief. Our team will review and reply within one business day.",
  "capp.notfound": "Capability not found.",
  "capp.back": "← All capabilities",
  "capp.view": "View capability",

  // Forum
  "forum.title": "Workshop Updates",
  "forum.intro": "New equipment, materials and announcements from TOREO.",
  "forum.kicker": "Forum",

  // FAQ page
  "faqp.title": "Frequently Asked Questions",
  "faqp.intro": "Everything you need to know before starting a project.",

  // Footer
  "foot.tag": "Concept · Design · Prototype · Manufacture",
  "foot.tagline": "From Concept to Reality",
  "foot.contact": "Contact",
  "foot.studio": "Studio",
  "foot.email": "Email",
  "foot.phone": "Phone",
  "foot.location": "Location",
  "foot.hours": "Hours",
  "foot.hours.v": "Mon — Fri / 08:00 — 16:00",
  "foot.rights": "All rights reserved",
  "foot.nav.why": "Why",
  "foot.nav.caps": "Capabilities",
  "foot.nav.catalog": "Catalog",
  "foot.nav.work": "Work",
  "foot.nav.process": "Process",
  "foot.nav.network": "Network",
  "foot.nav.inquiry": "Inquiry",

};

const gr: Dict = {
  "nav.intro": "ΑΡΧΙΚΗ",
  "nav.capabilities": "ΔΥΝΑΤΟΤΗΤΕΣ",
  "nav.process": "Διαδικασία",
  "nav.work": "Έργα",
  "nav.faq": "ΕΡΩΤΗΣΕΙΣ",
  "nav.equipment": "ΕΞΟΠΛΙΣΜΟΣ",
  "nav.portfolio": "PORTFOLIO",
  "nav.forum": "ΝΕΑ",
  "nav.company": "Η ΕΤΑΙΡΕΙΑ",
  "nav.inquiry": "UPLOAD CAD & REQUEST A QUOTE",
  "nav.cta": "UPLOAD CAD & REQUEST A QUOTE",

  "intro.headline": "ΑΠΟ ΤΗΝ ΙΔΕΑ ΣΤΗΝ ΠΡΑΓΜΑΤΙΚΟΤΗΤΑ",
  "intro.sub": "​",
  "intro.scroll": "SCROLL",
  "intro.xyz": "DESIGN· PROTOTYPE · MANUFACTURE· DELIVER",

  "concept.kicker": "Τι κάνουμε",
  "concept.title": "Σχεδιάζουμε, πρωτοτυποποιούμε και κατασκευάζουμε πραγματικά προϊόντα.",
  "concept.body": "Στείλτε μας την ιδέα, το σκίτσο ή το αρχείο CAD σας. Το μελετάμε, το πρωτοτυποποιούμε και κατασκευάζουμε το τελικό εξάρτημα.",
  "concept.cta": "UPLOAD CAD & REQUEST A QUOTE",

  "cap.kicker": "Δυνατότητες",
  "cap.title": "Έξι πράγματα που κάνουμε εξαιρετικά.",
  "cap.body": "Επιλέξτε μια δυνατότητα για υλικά, ανοχές και οδηγίες αποστολής αρχείων.",
  "cap.cta": "Δείτε τη δυνατότητα",

  "cap.01.t": "Σχεδιασμός & Ανάπτυξη",
  "cap.01.d": "Μετατρέπουμε ιδέες σε κατασκευάσιμα αρχεία CAD.",
  "cap.02.t": "Κοπή Fiber Laser",
  "cap.02.d": "Ακριβής κοπή σε χάλυβα, αλουμίνιο και ανοξείδωτο.",
  "cap.03.t": "Στραντζάρισμα & Συγκολλήσεις",
  "cap.03.d": "Κάμψη, συγκόλληση και συναρμολόγηση μεταλλικών εξαρτημάτων.",
  "cap.04.t": "3D ΕΚΤΥΠΩΣΗ",
  "cap.04.d": "Λειτουργικά εξαρτήματα και μικρές παραγωγές",
  "cap.05.t": "Σχεδιασμός → Πρωτότυπο",
  "cap.05.d": "Από το σκίτσο σε λειτουργικό πρωτότυπο μέσα σε ημέρες.",
  "cap.06.t": "Σειριακή Παραγωγή με Συνεργάτες",
  "cap.06.d": "Παραγωγή μικρών και μεσαίων σειρών — μεγαλύτερες ποσότητες συντονίζονται μέσω επιλεγμένων συνεργατών όταν απαιτείται.",

  "ch.idea.k": "Βήμα 1",
  "ch.idea.t": "Στείλτε μας την ιδέα σας.",
  "ch.idea.d": "Σκίτσο, φωτογραφία ή αρχείο CAD. Αν δεν έχετε, σας βοηθάμε να το φτιάξετε.",
  "ch.design.k": "Βήμα 2",
  "ch.design.t": "Τη σχεδιάζουμε.",
  "ch.design.d": "Η ομάδα μας τη μετατρέπει σε ακριβές, κατασκευάσιμο αρχείο.",
  "ch.proto.k": "Βήμα 3",
  "ch.proto.t": "Φτιάχνουμε το πρωτότυπο.",
  "ch.proto.d": "Κρατάτε λειτουργική έκδοση στα χέρια σας μέσα σε ημέρες — όχι μήνες.",
  "ch.mfg.k": "Βήμα 4",
  "ch.mfg.t": "Κατασκευή και παράδοση.",
  "ch.mfg.d": "Laser, στραντζάρισμα, συγκολλήσεις, 3D εκτύπωση — έτοιμα και αποστολή.",

  "portfolio.kicker": "Έργα",
  "portfolio.title": "​Αυτές είναι μερικές μόνο από τις δυνατότητες που προσφέρουμε.",

  "process.kicker": "Διαδικασία",
  "process.title": "Πώς λειτουργεί.",
  "p.idea.t": "Ιδέα",
  "p.idea.d": "Στείλτε μας σκίτσο, αρχείο ή περιγραφή.",
  "p.design.t": "Σχεδιασμός",
  "p.design.d": "Δημιουργούμε ένα κατασκευάσιμο αρχείο CAD.",
  "p.proto.t": "Πρωτότυπο",
  "p.proto.d": "Λειτουργικό δείγμα, γρήγορα.",
  "p.mfg.t": "Κατασκευή",
  "p.mfg.d": "Laser, στραντζάρισμα, συγκολλήσεις, 3D εκτύπωση.",
  "p.deliver.t": "Παράδοση",
  "p.deliver.d": "Τα έτοιμα εξαρτήματα αποστέλλονται σε Ελλάδα και ΕΕ.",

  "inquiry.kicker": "ΞΕΚΙΝΗΣΤΕ ΕΡΓΟ",
  "inquiry.title": "Πείτε μας τι χρειάζεστε.",
  "inquiry.intro": "Κάθε αίτημα ελέγχεται τεχνικά από την ομάδα μας και απαντάται εντός μίας εργάσιμης ημέρας.",
  "f.name": "ΟΝΟΜΑ *",
  "f.surname": "ΕΠΩΝΥΜΟ *",
  "f.email": "Email",
  "f.phone": "ΤΗΛΕΦΩΝΟ *",
  "f.company": "ΕΤΑΙΡΕΙΑ (ΠΡΟΑΙΡΕΤΙΚΟ)",
  "f.service": "ΥΠΗΡΕΣΙΑ",
  "f.material": "ΥΛΙΚΟ",
  "f.stage": "ΣΤΑΔΙΟ ΕΡΓΟΥ",
  "f.dimensions": "ΔΙΑΣΤΑΣΕΙΣ",
  "f.quantity": "ΠΟΣΟΤΗΤΑ",
  "f.upload": "ΕΠΙΣΥΝΑΨΗ ΑΡΧΕΙΩΝ",
  "f.help1": "ΘΕΛΩ ΦΙΝΙΡΙΣΜΑ",
  "f.help2": "ΘΕΛΩ ΒΟΗΘΕΙΑ ΣΤΗΝ ΑΝΑΠΤΥΞΗ ΤΗΣ ΙΔΕΑΣ ΜΟΥ.",
  "f.desc": "ΠΕΡΙΓΡΑΦΗ ΕΡΓΟΥ",
  "f.desc.ph": "Σε τι χρησιμεύει, πού θα χρησιμοποιηθεί, πότε το χρειάζεστε;",
  "f.submit": "ΑΠΟΣΤΟΛΗ",
  "f.sent": "Ελήφθη. Η ομάδα μας θα σας απαντήσει εντός μίας εργάσιμης ημέρας.",
  "f.select": "Επιλέξτε…",
  "f.review": "ΤΕΧΝΙΚΟΣ ΕΛΕΓΧΟΣ · 1 ΕΡΓΑΣΙΜΗ ΗΜΕΡΑ",

  "finale.kicker": "Έτοιμοι να φτιάξετε κάτι;",
  "finale.statement": "Από την ιδέα στην πραγματικότητα.",
  "finale.cta": "UPLOAD CAD & REQUEST A QUOTE",
  "finale.foot1": "© TOREO",
  "finale.foot2": "​",
  "finale.foot3": "DESIGN· PROTOTYPE · MANUFACTURE· DELIVER",

  // About
  "about.tag": "ΣΧΕΤΙΚΑ",
  "about.kicker": "ΣΧΕΤΙΚΑ ΜΕ ΤΗ TOREO",
  "about.title.l1": "ΟΛΟΚΛΗΡΩΜΕΝΟΣ ΣΥΝΕΡΓΑΤΗΣ",
  "about.title.l2": "",
  "about.title.l3": "",
  "about.body": "Δεν είμαστε ένα απλό εργαστήριο laser. Δεν είμαστε ένα απλό εργαστήριο 3D εκτυπώσεων. Είμαστε ένας κατασκευαστικός συνεργάτης που αναλαμβάνει έργα από την ιδέα, στο πρωτότυπο, μέχρι το τελικό εξάρτημα.",
  "about.specialize": "Εξειδικευόμαστε σε",

  // How it works
  "how.tag": "Η ΜΕΘΟΔΟΣ ΜΑΣ",
  "how.kicker": "Η ΜΕΘΟΔΟΣ ΜΑΣ",
  "how.title": "Έξι βήματα από την ιδέα στην παράδοση.",
  "how.s1.t": "Στείλτε μας την ιδέα σας",
  "how.s1.d": "Σκίτσο, σχέδιο, αρχείο STEP ή περιγραφή.",
  "how.s2.t": "Αξιολογούμε το έργο",
  "how.s2.d": "Επικοινωνούμε μαζί σας και συζητάμε τη βέλτιστη προσέγγιση.",
  "how.s3.t": "Σχεδιασμός & Μελέτη",
  "how.s3.d": "Εφόσον χρειάζεται, δημιουργούμε ή βελτιστοποιούμε το σχέδιο.",
  "how.s4.t": "Πρωτότυπο & Έλεγχος",
  "how.s4.d": "Παράγουμε και επαληθεύουμε την πρώτη έκδοση.",
  "how.s5.t": "Κατασκευή",
  "how.s5.d": "Η παραγωγή ξεκινά με την κατάλληλη μέθοδο και υλικό.",
  "how.s6.t": "Παράδοση",
  "how.s6.d": "Τα έτοιμα εξαρτήματα αποστέλλονται σε εσάς.",

  // Project CTA
  "cta.tag": "— / ΑΙΤΗΜΑ",
  "cta.kicker": "ΕΤΟΙΜΟΙ ΝΑ ΞΕΚΙΝΗΣΕΤΕ;",
  "cta.title.l1": "ΕΧΕΤΕ ΕΡΓΟ",
  "cta.title.l2": "ΣΤΟ ΜΥΑΛΟ ΣΑΣ;",
  "cta.lead": "ΞΕΚΙΝΗΣΤΕ ΕΔΩ.",
  "cta.body1": "Είτε έχετε σχέδιο, υπάρχουσα μελέτη ή απλώς μια ιδέα — μπορούμε να τη μετατρέψουμε σε πραγματικό προϊόν.",
  "cta.body2": "Από τον σχεδιασμό και την πρωτοτυποποίηση έως την κατασκευή και τη μαζική παραγωγή, είμαστε στη διάθεσή σας.",
  "cta.button": "UPLOAD CAD & REQUEST A QUOTE",

  // Capability page
  "capp.crumb.home": "Αρχική",
  "capp.crumb.caps": "Δυνατότητες",
  "capp.cta.quote": "UPLOAD CAD & REQUEST A QUOTE",
  "capp.cta.all": "Όλες οι Δυνατότητες",
  "capp.h.what": "Τι κάνουμε",
  "capp.h.materials": "ΥΛΙΚΑ & ΤΕΧΝΟΛΟΓΙΕΣ",
  "capp.h.process": "ΔΙΑΔΙΚΑΣΊΑ",
  "capp.h.apps": "Εφαρμογές",
  "capp.h.related": "Συναφείς Δυνατότητες",
  "capp.step": "ΒΗΜΑ",
  "capp.ready1": "Έτοιμοι να ξεκινήσετε με",
  "capp.ready.body": "Στείλτε τα αρχεία ή μια σύντομη περιγραφή. Η ομάδα μας θα ελέγξει και θα απαντήσει εντός μίας εργάσιμης ημέρας.",
  "capp.notfound": "Η δυνατότητα δεν βρέθηκε.",
  "capp.back": "← Όλες οι δυνατότητες",
  "capp.view": "Δείτε τη δυνατότητα",

  // Forum
  "forum.title": "ΝΕΑ ΑΠΟ ΤΟ ΕΡΓΑΣΤΗΡΙΟ",
  "forum.intro": "Νέος εξοπλισμός, υλικά και ανακοινώσεις από τη TOREO.",
  "forum.kicker": "Νέα",

  // FAQ page
  "faqp.title": "Συχνές Ερωτήσεις",
  "faqp.intro": "Όλα όσα χρειάζεται να γνωρίζετε πριν ξεκινήσετε ένα έργο.",

  // Footer
  "foot.tag": "ΙΔΕΑ · ΣΧΕΔΙΑΣΜΟΣ · ΠΡΩΤΟΤΥΠΟ · ΚΑΤΑΣΚΕΥΗ",
  "foot.tagline": "FROM IDEA TO REALITY",
  "foot.contact": "ΕΠΙΚΟΙΝΩΝΙΑ",
  "foot.studio": "ΣΤΟΥΝΤΙΟ",
  "foot.email": "Email",
  "foot.phone": "Τηλέφωνο",
  "foot.location": "Τοποθεσία",
  "foot.hours": "Ωράριο",
  "foot.hours.v": "Δευ — Παρ / 08:00 — 16:00",
  "foot.rights": "ΜΕ ΕΠΙΦΥΛΑΞΗ ΠΑΝΤΟΣ ΔΙΚΑΙΩΜΑΤΟΣ",
  "foot.nav.why": "ΓΙΑΤΙ ΕΜΑΣ",
  "foot.nav.caps": "ΔΥΝΑΤΟΤΗΤΕΣ",
  "foot.nav.catalog": "ΚΑΤΑΛΟΓΟΣ",
  "foot.nav.work": "Έργα",
  "foot.nav.process": "Διαδικασία",
  "foot.nav.network": "ΔΙΚΤΥΟ",
  "foot.nav.inquiry": "ΑΙΤΗΜΑ",

};


const dicts: Record<Lang, Dict> = { EN: en, GR: gr };

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: (k: string) => string }>({
  lang: "EN",
  setLang: () => {},
  t: (k) => k,
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("GR");
  useEffect(() => {
    try {
      const saved = localStorage.getItem("axis-lang") as Lang | null;
      if (saved === "EN" || saved === "GR") setLangState(saved);
    } catch {}
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang === "GR" ? "el" : "en";
  }, [lang]);
  // Saved only when the visitor actually picks a language (a necessary, user-requested preference).
  const setLang = (l: Lang) => {
    setLangState(l);
    try { localStorage.setItem("axis-lang", l); } catch {}
  };
  const t = (k: string) => dicts[lang][k] ?? k;
  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>;
}

export const useI18n = () => useContext(Ctx);
