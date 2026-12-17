import { memo } from "react";

import LessonCard from "./LessonCard.jsx";

function LessonGrid({ lessons = [] }) {
  if (!lessons.length) {
    return (
      <div className="rounded-[28px] border border-dashed border-line bg-white p-8 text-center text-muted">
        Chưa có bài học. Hãy thêm nội dung từ trang quản trị.
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {lessons.map((lesson, index) => (
        <LessonCard index={index} key={lesson.id} lesson={lesson} />
      ))}
    </div>
  );
}

export default memo(LessonGrid);
