
import kaplay from "https://unpkg.com/kaplay@3001.0.19/dist/kaplay.mjs";

kaplay({
  width: 400,
  height: 600,
  background: [0, 0, 0],
  stretch: false,
  letterbox: true,
});

loadSprite("nave", "./assets/PNG/playerShip1_orange.png");
loadSprite("laser", "./assets/PNG/Lasers/laserBlue01.png");
loadSprite("normal", "./assets/PNG/Meteors/meteorBrown_med1.png");
loadSprite("gigante", "./assets/PNG/Meteors/meteorBrown_big1.png");
loadSprite("poder", "./assets/PNG/Power-ups/powerupBlue.png");

loadSound("tiro", "./assets/Bonus/sfx_laser1.ogg");
loadSound("explosao", "./assets/Bonus/sfx_zap.ogg");
loadSound("coleta", "./assets/Bonus/sfx_twoTone.ogg");
loadSound("escudo", "./assets/Bonus/sfx_shieldUp.ogg");
loadSound("fim", "./assets/Bonus/sfx_lose.ogg");
loadSound("musica", "./assets/Bonus/musica.ogg");

let recorde = Number(localStorage.getItem("recorde")) || 0;
let musica;

function mensagem(conteudo, y, tamanho = 24) {
  add([
    text(conteudo, { size: tamanho, align: "center" }),
    pos(200, y),
    anchor("center"),
  ]);
}

scene("menu", () => {
  mensagem("SPACE SHOOTER", 170, 34);
  mensagem("Destrua os meteoros!", 245, 20);
  mensagem("WASD ou Setas: mover", 300, 18);
  mensagem("ESPACO: atirar", 335, 18);
  mensagem("Nao deixe as pedras passarem!", 380, 16);
  mensagem("ENTER PARA JOGAR", 460, 22);

  onKeyPress("enter", () => {
    if (!musica) {
      musica = play("musica", {
        loop: true,
        volume: 0.2,
      });
    }

    go("jogo");
  });
});

scene("jogo", () => {
  let pontos = 0;
  let poder = "";
  let tempo = 0;
  let perdeu = false;

  add([
    rect(400, 25),
    pos(0, 575),
    color(180, 0, 0),
    area(),
    "barreira",
  ]);

  const placar = add([
    text(`Pontos: 0  Recorde: ${recorde}`, { size: 19 }),
    pos(12, 12),
    z(10),
  ]);

  const aviso = add([
    text("", { size: 17 }),
    pos(12, 42),
    z(10),
  ]);

  const nave = add([
    sprite("nave"),
    pos(200, 520),
    anchor("center"),
    scale(0.5),
    area(),
    color(255, 255, 255),
  ]);

  function perder() {
    if (perdeu) return;

    perdeu = true;
    play("fim");
    go("derrota", pontos);
  }

  nave.onUpdate(() => {
    const velocidade = 250;

    if (isKeyDown("left") || isKeyDown("a"))
      nave.move(-velocidade, 0);

    if (isKeyDown("right") || isKeyDown("d"))
      nave.move(velocidade, 0);

    if (isKeyDown("up") || isKeyDown("w"))
      nave.move(0, -velocidade);

    if (isKeyDown("down") || isKeyDown("s"))
      nave.move(0, velocidade);

    nave.pos.x = clamp(nave.pos.x, 30, 370);
    nave.pos.y = clamp(nave.pos.y, 35, 520);

    if (tempo > 0) {
      tempo -= dt();

      if (tempo <= 0) {
        poder = "";
        aviso.text = "";
        nave.color = rgb(255, 255, 255);
      }
    }
  });

  function atirar(x, y) {
    add([
      sprite("laser"),
      pos(x, y),
      anchor("center"),
      scale(0.5),
      area(),
      move(UP, 500),
      offscreen({ destroy: true }),
      "tiro",
    ]);
  }

  onKeyPress("space", () => {
    if (perdeu) return;

    play("tiro", { volume: 0.3 });
    atirar(nave.pos.x, nave.pos.y - 30);

    if (poder === "triplo") {
      atirar(nave.pos.x - 25, nave.pos.y);
      atirar(nave.pos.x + 25, nave.pos.y);
    }
  });

  loop(0.8, () => {
    if (perdeu) return;

    const gigante = chance(0.2);

    add([
      sprite(gigante ? "gigante" : "normal"),
      pos(rand(70, 330), -100),
      anchor("center"),
      scale(gigante ? 1.3 : 0.85),
      area(),
      move(DOWN, rand(100, 170) + Math.min(pontos * 2, 100)),
      {
        vida: gigante ? 3 : 1,
        valor: gigante ? 3 : 1,
      },
      "meteoro",
    ]);
  });

  onCollide("meteoro", "barreira", () => {
    perder();
  });

  loop(8, () => {
    if (perdeu) return;

    add([
      sprite("poder"),
      pos(rand(40, 360), -30),
      anchor("center"),
      scale(0.6),
      area(),
      move(DOWN, 120),
      offscreen({ destroy: true }),
      "item",
    ]);
  });

  nave.onCollide("item", (item) => {
    if (perdeu || !item.exists()) return;

    destroy(item);
    play("coleta");

    poder = chance(0.5) ? "triplo" : "escudo";
    tempo = 8;

    if (poder === "triplo") {
      aviso.text = "TIRO TRIPLO!";
      nave.color = rgb(255, 255, 0);
    } else {
      aviso.text = "ESCUDO ATIVO!";
      nave.color = rgb(0, 150, 255);
      play("escudo");
    }
  });

  onCollide("tiro", "meteoro", (tiro, meteoro) => {
    if (perdeu || !tiro.exists() || !meteoro.exists()) return;

    destroy(tiro);
    meteoro.vida--;

    if (meteoro.vida <= 0) {
      destroy(meteoro);
      play("explosao", { volume: 0.4 });

      pontos += meteoro.valor;

      if (pontos > recorde) {
        recorde = pontos;
        localStorage.setItem("recorde", recorde);
      }

      placar.text = `Pontos: ${pontos}  Recorde: ${recorde}`;
    }
  });

  nave.onCollide("meteoro", (meteoro) => {
    if (perdeu || !meteoro.exists()) return;

    if (poder === "escudo") {
      destroy(meteoro);
      play("explosao", { volume: 0.4 });
      return;
    }

    perder();
  });
});

scene("derrota", (pontos) => {
  mensagem("GAME OVER", 190, 38);
  mensagem(`Pontos: ${pontos}`, 275);
  mensagem(`Recorde: ${recorde}`, 320);
  mensagem("ENTER PARA REINICIAR", 430, 20);

  onKeyPress("enter", () => {
    go("jogo");
  });
});

go("menu");
