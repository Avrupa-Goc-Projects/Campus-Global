# consultants

Empty until the client supplies signed consultants (authors, office staff). One JSON file per
person, validated by the `consultants` collection in `src/content.config.ts`:

```json
{ "slug": "", "name": "", "title": "", "photo": null, "bio": "", "offices": [], "sameAs": [] }
```

Do not add placeholder people. Pages that name an `author` or `reviewer` reference a file here.
