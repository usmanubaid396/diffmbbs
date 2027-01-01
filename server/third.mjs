import {drawBlocks} from "./first.mjs";

// UHS 2K23 Year 3, written exam tables, PDF pp. 222–224.
// https://uhs.edu.pk/downloads/mbbsintegratedcurriculum2k23-031.pdf#page=222
const written = {
  "Block 7": {Pharmacology:55, Pathology:50, "Community Medicine":2, Surgery:5,
    Medicine:5, "Forensic Medicine":18, Behavioral:2, "Patient Safety":3},
  "Block 8": {Pharmacology:22, Pathology:55, "Community Medicine":4, Surgery:20,
    Medicine:20, "Forensic Medicine":15, Behavioral:2, "Patient Safety":2},
  "Block 9": {Pharmacology:19, Pathology:22, "Community Medicine":42, Surgery:15,
    Medicine:15, "Forensic Medicine":20, Behavioral:2, "Family Medicine":5},
};

// The bank exposes Microbiology separately. Share Pathology's quota for
// sampling only, preserving the original subject in filters and feedback.
function bucket(t){
  return t.subject==="Microbiology" ? {...t,subject:"Pathology"} : t;
}

export function drawThird(items,count,questions,seen,rotation,topics){
  drawBlocks(items.map(bucket),count,questions,seen,rotation,topics.map(bucket),written);
}
