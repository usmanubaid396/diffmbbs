// Local editorial report. Not included in the public practice bundles.
import {thirdBank} from './third-curriculum.mjs';
const {topics,rows}=thirdBank();
for(const {id,question,topic} of rows){
  const {block,section,subject,parent,topic:subtopic,code,page}=topics[topic];
  console.log(JSON.stringify({id,block,module:section,subject,topic:parent,subtopic,code,blockPdfPage:page||null,question}));
}
