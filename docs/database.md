# MongoDB Schema Relationships

We utilize MongoDB with Mongoose referencing.

- **User**: Base model containing authorization credentials.
- **Profile**: Referenced 1-to-1 with User containing personal history.
- **Interview**: Referenced 1-to-many with User containing assessments.
- **Resume**: Referenced 1-to-1 with User containing versions list.
- **Note**: Referenced 1-to-many with User.
- **Job**: Referenced 1-to-many with User containing job search pipelines.
