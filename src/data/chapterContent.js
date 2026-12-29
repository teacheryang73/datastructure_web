import ch1Concepts from './ch1/concepts.json';
import ch1Problems from './ch1/problems.json';
import ch2Concepts from './ch2/concepts.json';
import ch2Problems from './ch2/problems.json';
import ch3Concepts from './ch3/concepts.json';
import ch3Problems from './ch3/problems.json';
import ch4Concepts from './ch4/concepts.json';
import ch4Problems from './ch4/problems.json';
import ch5Concepts from './ch5/concepts.json';
import ch5Problems from './ch5/problems.json';

export const CHAPTER_CONTENT = {
  ch1: { concepts: ch1Concepts, problems: ch1Problems },
  ch2: { concepts: ch2Concepts, problems: ch2Problems },
  ch3: { concepts: ch3Concepts, problems: ch3Problems },
  ch4: { concepts: ch4Concepts, problems: ch4Problems },
  ch5: { concepts: ch5Concepts, problems: ch5Problems },
};

export function getChapterData(chapterId) {
  return CHAPTER_CONTENT[chapterId] || { concepts: [], problems: [] };
}
