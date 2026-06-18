import Link from "next/link"
import { BookOpen, Calendar, ArrowRight } from "lucide-react"

interface CourseCardProps {
  id: string
  title: string
  code: string
  instructor: string
  progress: number
}

export function CourseCard({ id, title, code, instructor, progress }: CourseCardProps) {
  return (
    <div className="group border rounded-xl bg-card text-card-foreground shadow-sm overflow-hidden flex flex-col justify-between transition-all hover:shadow-md">
      <div className="p-5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono uppercase bg-muted px-2 py-0.5 rounded text-muted-foreground">{code}</span>
          <BookOpen className="h-4 w-4 text-muted-foreground" />
        </div>
        <div>
          <h4 className="font-semibold text-lg leading-tight group-hover:text-primary transition-colors">{title}</h4>
          <p className="text-sm text-muted-foreground mt-1">Instructor: {instructor}</p>
        </div>
      </div>

      <div className="border-t bg-muted/30 p-4 space-y-3">
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-medium">
            <span className="text-muted-foreground">Course Progress</span>
            <span>{progress}%</span>
          </div>
          <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
            <div className="h-full bg-primary transition-all duration-300" style={{ width: `\${progress}%` }} />
          </div>
        </div>

        <Link 
          href={`/student/courses/\${id}`}
          className="w-full flex items-center justify-center gap-1.5 text-sm font-medium bg-secondary text-secondary-foreground hover:bg-secondary/80 py-2 rounded-lg transition-colors"
        >
          View Course <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  )
}