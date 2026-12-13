# software-project

Team Software Engineering Projects

Collect all your software engineering project files, resources, etc here.

The vision of this project is to make doctor appointments simple, fast, and convenient.
It allows users to easily find doctors and available appointment slots online.
Users can book, cancel, and manage their appointments without visiting the clinic.
The system aims to improve healthcare access and reduce waiting time for patients.


## Run locally

Requires Node.js 20.19+ (or 22.12+) and npm.

```sh
cd doctor-appointment-react
npm ci
cp .env.example .env   # then fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm run dev
```

Open the address Vite prints (usually `http://localhost:5173`). The values come from your Supabase project under **Project Settings → API**. `.env` is git-ignored, so keys stay on your machine.

Other commands: `npm run lint` and `npm run build`.

## `AI_LOG.md`

Every time you update your project, please make a note of what you did in the `AI_LOG.md` file, according to the following template.

```markdown
## [Milestone name] — [Date]
**Tool(s) used:*Gemini*
**What I asked for:*I asked Gemini for help building my Doctor Appointment project and uploading it to GitHub*
**What I kept as-is:*I kept the basic project structure, ASP.NET Core MVC setup, and the GitHub repository*
**What I changed or rejected, and why:*I rejected suggestions that did not fit my project requirements and kept the features and design that matched my Doctor Appointment System.*
**Something the AI got wrong that I had to catch:*The AI suggested that my ASP.NET Core MVC project could be directly deployed to Netlify. I learned that Netlify is not a straightforward hosting platform for an ASP.NET Core MVC server application.*
```
