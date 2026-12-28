import type {Question} from "../src/components/Quiz";
type Row = Omit<Question,"topic"|"subject">;
export function sample(topics:{subject:string;section:string;topic:string;count:number;weight:number|null}[], bank:Row[][],
  args:{subject:string;choices:number[];count:number;seed:number;offset:number}):{questions:Question[];offset:number};
