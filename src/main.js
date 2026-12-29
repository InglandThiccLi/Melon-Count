import { 
    Application, Graphics, Text, TextStyle, Color, TextureStyle,
    Sprite, Assets, Container, AnimatedSprite,
    TilingSprite, BlurFilter, NoiseFilter
} from "pixi.js";

import { OutlineFilter, GlowFilter } from 'pixi-filters';

import { initDevtools } from "@pixi/devtools";
import { sound } from '@pixi/sound';
import { centerPivot, centerAnchor, testForAABB } from './helper.js';

function spawnMelon(container, bundle, melonList) {
    let id = 1;
    for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 5; j++) {
            const melon = new Sprite(bundle.melon);
            melon.height = 100;
            melon.width = 100;
            centerAnchor(melon);
            melon.position.set(window.innerWidth / 5 * j + 100, window.innerHeight / 4 * i * 0.8 + 100);
            melonList.set(melon.uid, id);
            id += 1;
            container.addChild(melon);
        }
    }
}

(async ()=>{
    // Init
    const app = new Application();
    await app.init(
        {
           resizeTo: window,
           backgroundColor: 0xffffff,
        }
    );
    app.stage.eventMode = 'static';
    app.stage.hitArea = app.screen;
    app.canvas.style.position = "absolute";
    TextureStyle.defaultOptions.scaleMode = 'nearest';

    // Manifest
    await Assets.init({manifest: `${import.meta.env.BASE_URL}manifest.json`});

    // Debug
    initDevtools({app});

    // Load assets
    const bundle = await Assets.loadBundle('melon');
    const container = new Container();
    const numberTextContainer = new Container();
    app.stage.addChild(container);
    app.stage.addChild(numberTextContainer);
    const outline = new OutlineFilter({ thickness: 3, color: 0xffff00 });

    const number_line = new Sprite(bundle.number_line);
    number_line.scale.set(1.06);
    number_line.anchor.set(0, 0.5);
    number_line.zIndex = -100;
    number_line.position.set(700+30, window.innerHeight - 25);
    app.stage.addChild(number_line);


    const ts1 = new TextStyle({
        fill: new Color('green'),
        stroke: { color: '#eee', width: 4 },
        fontSize: 36,
        fontFamily: 'serif'
    });
    const missionText = new Text({
        text: '',
        style: ts1
    });
    missionText.anchor.set(0, 0.5);
    missionText.position.set(50, window.innerHeight - 50);
    app.stage.addChild(missionText);

    const nextRoundText = new Text({
        text: '下一關->',
        style: ts1
    });
    nextRoundText.anchor.set(1, 0.5);
    nextRoundText.position.set(window.innerWidth-25, window.innerHeight - 50);
    nextRoundText.eventMode = 'static';
    nextRoundText.cursor = 'pointer';
    nextRoundText.on('pointerdown', ()=>{
        reset();
    });

    // Main
    const melonList = new Map();

    let targetNumber = parseInt(Math.random() * 10) + 1;
    const num = {current: 0, next: 1};

    let round = 1;

    spawnMelon(container, bundle, melonList);

    function reset() {
        let removed = container.removeChildren();
        for (const child of removed) {
            melonList.clear();
            child.destroy();
        }
        removed = numberTextContainer.removeChildren();
        for (const child of removed) {
            melonList.clear();
            child.destroy();
        }
        app.stage.removeChild(nextRoundText);
        spawnMelon(container, bundle, melonList);
        bindInput();

        targetNumber = parseInt(Math.random() * 20) + 1;
        num.current = 0;
        num.next = 1;
        missionText.text = '請按順序點'+targetNumber+'個西瓜。從左上角開始。';
    }

    function bindInput() {
        for (const melon of container.children) {
            melon.eventMode = 'static';
            melon.cursor = 'pointer';
            melon.on('pointerdown', ()=>{
                const melonID = melonList.get(melon.uid);
                if (melonID == num.next) {
                    melon.width = 25;
                    melon.height = 25;
                    melon.position.set(700 + 31 * melonID, window.innerHeight - 50);
                    num.current = melonID;
                    num.next = num.current + 1;
                    melon.eventMode = 'none';
                    melon.cursor = 'none';
                    
                    const numberText = new Text({
                        text: '',
                        style: ts1.clone()
                    });
                    numberText.style.fill = '#000';
                    numberText.style.fontSize = 24;
                    numberText.anchor.set(0.5, 0.5);
                    numberText.zIndex = 100;
                    numberText.text = melonID;
                    numberText.position.set(700 + 31 * melonID, window.innerHeight - 50);
                    numberTextContainer.addChild(numberText);

                    missionText.text = '請繼續按順序點'+(targetNumber-num.current)+'個西瓜。';

                    if (num.current == targetNumber) {
                        for (const melon of container.children) {
                            melon.eventMode = 'none';
                            melon.cursor = 'none';
                        }
                        missionText.text = '你已完成任務！一共數了'+targetNumber+'個西瓜。';
                        app.stage.addChild(nextRoundText);
                        round += 1;
                    }
                } else {
                    const entry = [...melonList.entries()].find(([uid, id]) => id == num.next);
                    container.getChildAt(entry[1]-1).filters = [outline];
                    missionText.text = '加油！請按順序選擇第'+num.next+'個西瓜。';
                    setTimeout(()=>{
                        container.getChildAt(entry[1]-1).filters = [];
                    }, 3000);
                }
            });
        }
    }
    
    bindInput();
    missionText.text = '請按順序點'+targetNumber+'個西瓜。從左上角開始。';

    document.body.appendChild(app.canvas);
})();