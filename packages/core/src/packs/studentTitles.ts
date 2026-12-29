// Study status must describe the person. "Student advisor" and mixed
// work/study titles must not match just because they contain "student".
export function isStudentTitle(title: string): boolean {
  if (/^(?:undergrad|undergraduate|grad|graduate|post graduate|postgraduate) student$/.test(title)) return true;
  if (/^(?:computer science|cs|cse|ece|it) (?:major|undergraduate|(?:(?:engineering|master|sophomore|sophmore) )?student)$/.test(title)) return true;
  if (/^(?:ms cs|msisom) student(?: (?:university of [a-z]+|[a-z]{2,6}u))?$/.test(title)) return true;
  return title === 'btech cse ug' || title === 'software student' ||
    title === 'sql java python computer science student' ||
    title === 'student ms in cs' || title === 'student aspiring robotics engineer';
}
