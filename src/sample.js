// Add rectangle
const rectangle = new Graphics()
.rect(200, 200, 100, 160)
.fill({
    color: 0x2453f2,
    alpha: 0.1
})
.stroke({
    width: 10,
    color: 0x000000
})
rectangle.pivot.set(250,280);
rectangle.position.set(200, 200);
rectangle.rotation = Math.PI/4;
app.stage.addChild(rectangle);


// Add star
const star = new Graphics()
.star(0, 0, 8, 100, 12)
.fill({
    color: 0xffff00,
    alpha: 1
})
.stroke({
    width: 2,
    color: 0xfaf
})
app.stage.addChild(star);


// Add text
const ts1 = new TextStyle({
    fill: new Color('red'),
    stroke: { color: '#000000', width: 4 },
    fontSize: 50,
    fontStyle: 'italic',
    fontFamily: 'serif'
})
const text1 = new Text({
    x: 130,
    y: 245,
    text: 'ABC',
    style: ts1
});
text1.anchor.set(0.5);
text1.position.set(100, 100);
text1.rotation = Math.PI;
app.stage.addChild(text1);


// Add sprite
const treeTexture = await Assets.load('/images/tree.png');
//const sprite = Sprite.from(texture);
const tree = new Sprite(treeTexture);
tree.anchor.set(0.5);
tree.position.set(700, 300);
tree.rotation = Math.PI / 2;
//sprite.scale.set(0.25, 0.25);
tree.width = 50;
tree.height = 50;
app.stage.addChild(tree);


// Mouse interations
app.stage.sortableChildren = true;
const setRandomLocation = (/** @type {{ target: any; }} */ event) => {
    const target = event.target;
    const highestZ = Math.max(0, ...app.stage.children.map(child => child.zIndex));
    target.zIndex = highestZ + 1;
    target.x = Math.random() * (window.innerWidth - 200) + 100;
    target.y = Math.random() * (window.innerHeight - 200) + 100;
}

rectangle.eventMode = 'static';
rectangle.cursor = 'pointer';
rectangle.on('pointerdown', setRandomLocation);

star.eventMode = 'dynamic';
star.cursor = 'pointer';
star.on('pointerdown', setRandomLocation);


// Ticker
const circle = new Graphics();

/*
app.ticker.add(() => {
    circle.circle(
        Math.random() * window.innerWidth, 
        Math.random() * window.innerHeight, 
        Math.random() * 5 + 1)
    .fill({
        color: 'blue',
    })
    .stroke({
        color: 'red',
        width: 1
    })

    app.stage.addChild(circle);
});
*/
app.ticker.add((ticker) => {
    // text1.rotation += ticker.elapsedMS * 2 * Math.PI * 0.0166666667;
    text1.rotation += ticker.deltaTime * 2 * Math.PI * 0.0166666667;
});

// On render
tree.onRender = () => { 
    tree.rotation += 0.01;
};


// Container
const treeContainer = new Container();
app.stage.addChild(treeContainer);

const tree2 = new Sprite(treeTexture);
tree2.scale.set(0.15, 0.15);
tree2.position.set(0);

const tree3 = new Sprite(treeTexture);
tree3.scale.set(0.15, 0.15);
tree3.position.set(50);

treeContainer.addChild(tree2);
treeContainer.addChild(tree3);

centerPivot(treeContainer);

treeContainer.position.set(200, 200);


// Assets promise
const pwekishFont = await Assets.load('/fonts/pwekish.ttf');
const ts2 = new TextStyle({
    fill: '#000000',
    stroke: { color: '#000000', width: 1 },
    fontSize: 40,
    fontFamily: pwekishFont.family
});

const text2 = new Text({
    x: 1000,
    y: 500,
    text: '󰃘󰃂󰁪󰂚',
    style: ts2
});

app.stage.addChild(text2);


// Bundles & Manifests
/*
Assets.addBundle('trees', {
    green_tree: '/images/tree.png',
    blue_tree: '/images/blue_tree.png',
    red_tree: '/images/red_tree.png',
});
*/
const treeBundle = await Assets.loadBundle('trees');

const blue_tree1 = Sprite.from(treeBundle.blue_tree);
blue_tree1.width = 100;
blue_tree1.height = 100;
blue_tree1.anchor.set(0.5);
blue_tree1.position.set(500, 200);
app.stage.addChild(blue_tree1);

const red_tree1 = Sprite.from(treeBundle.red_tree);
red_tree1.width = 100;
red_tree1.height = 100;
red_tree1.anchor.set(0.5);
red_tree1.position.set(600, 200);
app.stage.addChild(red_tree1);


// Spritesheet
const warriorAtlas = await Assets.load('spritesheets/warrior/warrior.json');
const animatedWarrior = new AnimatedSprite(warriorAtlas.animations.walk);

centerAnchor(animatedWarrior);
animatedWarrior.scale.set(3);
animatedWarrior.position.set(400, 400);
app.stage.addChild(animatedWarrior);
animatedWarrior.play();
animatedWarrior.animationSpeed = 0.1;

// Tiling sprite
const texture = await Assets.load('images/forest.png');
const bgSprite = new TilingSprite({
    texture, width: app.screen.width, height: app.screen.height
});

bgSprite.zIndex = -100;
bgSprite.tileScale.set(10);
app.ticker.add((ticker) => {
    bgSprite.tilePosition.x -= 1;
});

app.stage.addChild(bgSprite);

bgSprite.filters = [
    new NoiseFilter({noise: 1}),
    new BlurFilter({strength: 2})
]

animatedWarrior.filters = new BlurFilter({strength: 1});


// Sound
sound.add('music', { url: 'music/music.mp3', loop: true, volume: 0.25})
sound.play('music');