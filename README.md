# QuizVerse

QuizVerse is a quiz web app I made for the Web Development Foundations with JavaScript and TypeScript subject (Semester 3). It uses HTML, CSS and TypeScript only, no framework.

Live link: https://aadit00.github.io/QuizVerse/

## About the project

The user enters a name, picks a category, difficulty and number of questions, and then plays a timed quiz. Questions come from the Open Trivia DB API. The Computers category works as a "Dev Quiz" which is related to our own subject. At the end the score is shown and saved on a leaderboard.

## Features

- Questions fetched from Open Trivia DB using the Fetch API
- 15 second timer for every question
- Progress bar and live score with streak counter
- 50:50 lifeline (can be used once per quiz)
- Study Mode: wrong answers get saved and can be practised again using the Revise Mistakes button
- Leaderboard (top 10) stored in localStorage
- Error message if the API fails or not enough questions are available
- Responsive layout and dark mode (follows system theme)

## Syllabus mapping

| Unit | Topic | Where it is used |
|---|---|---|
| 1 | HTML5 | Semantic tags (header, main, section, footer), form with labels, leaderboard table, aria-live and role="alert", meta description |
| 2 | CSS3 | Flexbox, CSS Grid for options, media queries, CSS variables, transitions and animations |
| 3 | JavaScript basics | Closure in the timer, map/filter/sort, arrays and objects, template literals, destructuring, modules, try/catch |
| 4 | Browser JS and async | DOM selection and events, form validation, localStorage, JSON, Fetch API, async/await, API error handling |
| 5 | TypeScript and workflow | Interfaces, generics (load and save functions), type annotations, ES modules, npm, tsc, Git and GitHub |

