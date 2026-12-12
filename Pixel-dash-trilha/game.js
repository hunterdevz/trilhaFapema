kaplay({
    width: 960,
    height: 540,
    background: [25, 35, 50]
});

loadSprite("player", "assets/player.png");
loadSprite("ground", "assets/ground.png");
loadSprite("background", "assets/background.png");
loadSprite("spike", "assets/spikesHigh.png");
loadSprite("gem", "assets/gem.png");
loadSprite("finish", "assets/finish.png");
loadSound("pulo", "assets/jump.ogg");
loadSound("moeda", "assets/coin.ogg");
loadSound("derrota", "assets/death.ogg");
loadSound("vitoria", "assets/win.ogg");
loadSound("musica", "assets/music.ogg");

setGravity(1600);
const velocidade = 300;
const chao = 476;
let musica;

scene("menu", (mensagem, pontos) => {
    add([text(mensagem, { size: 48 }), pos(480, 180), anchor("center")]);

    if (pontos !== undefined) {
        add([text("Gemas: " + pontos + "/5"), pos(480, 260), anchor("center")]);
    }
    add([text("ENTER para jogar"), pos(480, 330), anchor("center")]);
    onKeyPress("enter", () => {
        if (!musica) musica = play("musica", { loop: true, volume: 0.16 });
        go("jogo");
    });
});

scene("jogo", () => {
    let pontos = 0;

    for (let x = 0; x < 1920; x += 960) {
        const fundo = add([
            sprite("background", { width: 960, height: 540 }),
            pos(x, 0), move(LEFT, 60)
        ]);
        fundo.onUpdate(() => {
            if (fundo.pos.x <= -960) fundo.pos.x += 1920;
        });
    }

    for (let x = 0; x < 1024; x += 64) {
        const piso = add([
            sprite("ground", { width: 64, height: 64 }),
            pos(x, chao), move(LEFT, velocidade)
        ]);
        piso.onUpdate(() => {
            if (piso.pos.x <= -64) piso.pos.x += 1024;
        });
    }

    add([
        rect(960, 64), pos(0, chao),
        area(), body({ isStatic: true }), opacity(0)
    ]);

    const jogador = add([
        sprite("player", { width: 48, height: 48 }),
        pos(120, chao - 48), area(), body()
    ]);

    const placar = add([text("Gemas: 0/5"), pos(20, 20)]);

    onKeyPress("space", () => {
        if (jogador.isGrounded()) {
            jogador.jump(650);
            play("pulo", { volume: 0.11 });
        }
    });

    for (let x = 1000; x <= 6400; x += 600) {
        add([
            sprite("spike", { width: 48, height: 48 }),
            pos(x, chao - 48), area(),
            move(LEFT, velocidade), "espinho"
        ]);
    }

    for (let x = 1300; x <= 6100; x += 1200) {
        add([
            sprite("gem", { width: 32, height: 32 }),
            pos(x, chao - 110), area(),
            move(LEFT, velocidade), "gema"
        ]);
    }

    const chegada = add([
        sprite("finish", { width: 64, height: 96 }),
        pos(7000, chao - 96), move(LEFT, velocidade)
    ]);

    jogador.onCollide("espinho", () => {
        play("derrota", { volume: 0.28 });
        go("menu", "GAME OVER", pontos);
    });
    jogador.onCollide("gema", (gema) => {
        destroy(gema);
        pontos++;
        play("moeda", { volume: 0.22 });
        placar.text = "Gemas: " + pontos + "/5";
    });
    
    chegada.onUpdate(() => {
        if (chegada.pos.x <= jogador.pos.x) {
            play("vitoria", { volume: 0.28 });
            go("menu", "VOCE GANHOU!", pontos);
        }
    });

    onKeyPress("enter", () => go("jogo"));
});

go("menu", "PIXEL DASH");