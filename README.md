# Amigo Oculto

Um grupo só. Cada pessoa entra, monta a lista de desejos e, quando o organizador sorteia, vê apenas quem tirou.

O sorteio fica em texto no Firestore do projeto `pooptime-374c3`, nas coleções `amigoOculto_*`. Quem administra o Firebase consegue ler o mapa inteiro. Na tela, cada pessoa vê só o próprio resultado e a lista de quem tirou.

## Rodar

```bash
npm install
npm run dev
```

O `.env.local` usa o mesmo Firebase do PoopTime. O modelo está em `.env.example`.

`ORGANIZER_EMAIL` define quem pode apertar o sorteio. O padrão, se a variável faltar, é `heitorlimamorei@gmail.com`.

Login: Google ou email e senha. O provedor de email/senha deste projeto Firebase está ligado.
