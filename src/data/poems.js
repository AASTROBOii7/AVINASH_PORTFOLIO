/** Why poetry matters, shown on the surface of planet Literature. */
export const WHY = [
  'Some feelings are too big to say out loud, so I write them down. Poetry gave me a quiet place to set a thought down, turn it over and finally understand it.',
  'It taught me to slow down, to notice small things, and to be honest in a few words when many would only hide the truth.',
]

// The poems, in the order the teleporter visits them. An empty line starts a new verse.
//   scene: the moving background, from src/lib/scenes.js
//   ink: 'dark' for dark letters on a bright scene
//   gold: a word to pick out in gold
export const POEMS = [
  {
    scene: 'dusk',
    text: `It's you and me
Over the horizon
Staring into eachother 's eyes
If there's a smile
Enough to beguile.
A gentle breeze
The stars align
Our souls entwined
Your hand in mine.
No words spoken
None are required.
The world fades out
It’s you and me
An endless love
As vast as the sea.`,
  },
  {
    scene: 'sea',
    text: `In the vast Sea
And the last of land
There I am waiting for u.
It's when the sun
meets the waves around
There goes the last ship
back to the ground
The whispers of tides
And the moon arise
The world goes silent
On itself around
I'll wait forever
Together we will stand.
In the vast Sea
And the last of land.`,
  },
  {
    scene: 'crescent',
    text: `The moon in the sky
The smile on your face
The sparkle in your eyes
The words you speak
forever in my mind
The best of all
My Angel from the sky
The world goes silent
When you reflect on my eye
You are all that I want
For the rest of my life.
This is the time
I thought to myself
You are my forever
My hearts guiding light`,
  },
  {
    scene: 'forest',
    text: `I am there
At the start of a new life
But not the end of one.

I am there
To give you strength,
Not bring you to your knees.

I am there
To calm the storm,
But not to freeze.

I am there
To lift you up,
So you may rise.

I am there
To lead you up
But not to break.

I am there
To light your way,
Not blind your eyes.

I am there
To heal your hurt
But not to hurt.

What am I
You ask

I am hope....`,
  },
  {
    scene: 'ember',
    text: `Stuck in the darkness
There I was
Once and for all
There grew the light
I was happy
as the light grew big
Then I saw the source Afterall
It was me burning to the ground`,
  },
  {
    scene: 'meadow',
    text: `Here ends the day
Talking to the star
That shined on me
But going away for now
Waiting for tomorrow
When the star comes back
To shine on me
Where the new journey starts.`,
  },
  {
    scene: 'garden',
    text: `Where are you my dear
A long day with you not around
The happiness fading
The darkness crawling into my heart
Trying to slow it down
It felt like my soul left me
Adrift on an endless empty sea
But then I see you
Like a butterfly
In the garden of delight
Holding the light in the night
There beats my heart for U
Turning me into me my love`,
  },
  {
    scene: 'storm',
    text: `Gray giants gather, dark and deep,
Where heavy secrets sleep.
Then with a sigh, a tear, a spray,
They wash the world and ended the day
The land drinks deep, the air turns cool,
The life renewing from this watery tool`,
  },
  {
    scene: 'lake',
    text: `I don’t follow roads
that promise much,
I follow where
your laughter goes.
Somehow the world
feels rightly placed
Wherever your quiet
presence flows.

The path we walk
is not made of stone,
It’s made of trust
and borrowed skies,
Of unspoken vows
and gentle storms
That learns to rest
inside your eyes.

I don’t need maps,
I don’t need signs,
Your footsteps is north enough.
A promise at every
step of life.`,
  },
  {
    scene: 'pink',
    ink: 'dark',
    text: `The sky wore shades of pink tonight,
as if the evening knew your name,
and every drop upon the road
held a little piece of flame.

The trees stood still,
the world grew quiet,
the rain left mirrors in its wake,
in that soft, forgotten hour.

Maybe I’d walk with you beneath it,
with nowhere to go,
no need to speak,
and your smile making the evening weak.

And when the last light fades away,
I’d still have one thing left to say
some sunsets are beautiful alone,
but this one needed you to stay.`,
  },
  {
    scene: 'fairy',
    gold: 'fairy',
    text: `Above the world, a shifting sphere,
The moon turns blue, then bleeds to red,
While glittering stars drift far and near
Across the vast sapphire spread.

The heavens dance in endless grace,
A boundless sea of cosmic haze
Yet all the wonders in that space
Could never beat those eyes of yours.

You wear a crown of playful spite,
And claim a devils wicked name,
Yet everywhere you bring a light
No shadow could ever tame.

You speak of mischief, sharp and cold,
As if your heart were dark and curled
Unknowing that the truth is told
You are the fairy of the world.

Every step behind us leaves a trace,
A quiet echo in the dust and stone,
Through shifting seasons and a changing pace,
A journey that is ours and ours alone in the phase.`,
  },
  {
    scene: 'starfall',
    text: `An empty mind at the edge of a ledge,
Gazing at skies with eyes open wide,
A star breaks loose and begins its pledge,
Falling softly from the vast blue edge.
It carves through clouds , a silver thread,
A trembling path where wishes bled.
The night leans close, the world became still.

As light bends softly to my will,
The line it drew began to gleam,
A whisper curved, a breath took form,
From mist and glow , the outline grew,
Soft as dawn and veil in dew.
The arc of starlight, fine and fair,
Seemed caught upon the breath of air.

The moonlight brushed what seemed like eyes
The night began to breathe a life I know can be mine.
No hand could paint what the heaven wove,
A moving stillness, born out of love.`,
  },
]

/** The poem a hash like #/literature/3 leads to, if there is one. */
export const poemAt = (hash) => POEMS[Number(/^#\/literature\/([1-9]\d*)$/.exec(hash)?.[1]) - 1]
