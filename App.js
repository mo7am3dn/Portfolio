const useGlowPointer = () => {
  const UPDATE = React.useCallback(({ x, y }) => {
    document.documentElement.style.setProperty('--x', x.toFixed(2))
    document.documentElement.style.setProperty(
      '--xp',
      (x / window.innerWidth).toFixed(2)
    )
    document.documentElement.style.setProperty('--y', y.toFixed(2))
    document.documentElement.style.setProperty(
      '--yp',
      (y / window.innerHeight).toFixed(2)
    )
  }, [])
  React.useEffect(() => {
    document.body.addEventListener('pointermove', UPDATE)
    return () => {
      document.body.removeEventListener('pointermove', UPDATE)
    }
  }, [])
  return null
}

const App = () => {
  const setGlow = useGlowPointer()
  const controller = React.useRef(null)
  const cardsFolder = React.useRef(null)
  const sceneFolder = React.useRef(null)
  const explodingRef = React.useRef(null)
  const exploder = React.useRef(null)
  const spreader = React.useRef(null)
  const spreadingRef = React.useRef(null)
  const [cards, setCards] = React.useState([])
  const [exploding, setExploding] = React.useState(false)
  const [spreading, setSpreading] = React.useState(false)

  const removeCard = React.useCallback(
    (id) => {
      if (explodingRef.current) return null
      cardsFolder.current.removeFolder(
        cardsFolder.current.__folders[`Card (${id})`]
      )
      setCards((cards) => {
        return cards.filter((card) => card.id !== id)
      })
    },
    [cards]
  )

  const addCard = () => {
    setCards((cards) => {
      if (cards.length === 4) return cards
      const newCard = {
        id: crypto.randomUUID(),
        spread: gsap.utils.random(0, 1000),
        outer: true,
        control: false,
        base: gsap.utils.random(0, 359),
      }
      // Add a folder to the controller
      const CARD_CONFIG = {
        removeCard: () => removeCard(newCard.id),
        ...newCard,
      }
      const UPDATE = () => {
        setCards((cards) => {
          return cards.map((card, index) => {
            if (card.id === newCard.id)
              return {
                ...newCard,
                ...CARD_CONFIG,
              }
            return card
          })
        })
      }
      const newCardFolder = cardsFolder.current.addFolder(
        `Card (${newCard.id})`
      )
      // Add characteristics for each card here
      newCardFolder
        .add(CARD_CONFIG, 'base', 0, 359, 1)
        .name('Base Hue')
        .onChange(UPDATE)
      newCardFolder
        .add(CARD_CONFIG, 'spread', 0, 1000, 1)
        .name('Hue Spread')
        .onChange(UPDATE)
      newCardFolder
        .add(CARD_CONFIG, 'outer')
        .name('Outer Glow')
        .onChange(UPDATE)
      newCardFolder
        .add(CARD_CONFIG, 'control')
        .name('Control Glow')
        .onChange(UPDATE)

      // Add a way to remove the card
      newCardFolder.add(CARD_CONFIG, 'removeCard').name('Remove Card')

      return [...cards, newCard]
    })
  }

  const spread = () => {
    document.documentElement.toggleAttribute('data-spread')
    setSpreading(spreading => !spreading)
  }

  React.useEffect(() => {
    if (cards.length > 0) {
      document.body.style.setProperty('--base', cards[0].base)
      document.body.style.setProperty('--spread', cards[0].spread)
    }
  }, [spreading])

  React.useEffect(() => {
    if (exploding) {
      const CENTER_CARD = document.querySelector('.dummy__backdrop')
        const BOUNDS = CENTER_CARD.getBoundingClientRect()
        const CONTROL = document.querySelector('.wrapper:first-of-type :is(a, button)')
        const CONTROL_BOUNDS = CONTROL.getBoundingClientRect()
        gsap.set('.wrapper:first-of-type', {
          '--left': BOUNDS.x,
          '--top': BOUNDS.y,
        })
        gsap.set(CONTROL, {
          '--left': CONTROL_BOUNDS.x,
          '--top': CONTROL_BOUNDS.y,
        })
    }
  }, [exploding])

  const explode = () => {
    setExploding(exploding => {
      document.documentElement.toggleAttribute('data-explode')
      return !exploding
    })
  }

  const CONFIG = {
    body: 'rgb(0, 10, 15)',
    icon: 0,
    movement: 150,
    addCard: () => {
      addCard()
    },
    explode: false,
    spread: false,
    border: 2,
    radius: 12,
    saturation: 100,
    lightness: 50,
    size: 150,
    card: 'rgb(153, 153, 153)',
    cardalpha: 0.15,
    cardblur: 4,
    'bg-spot-opacity': 0.1,
    'border-spot-opacity': 1,
    'border-light-opacity': 1,
  }

  const SYNC_STYLES = () => {
    for (const key of Object.keys(CONFIG)) {
      if (
        key !== 'addCard' &&
        key !== 'explode' &&
        key !== 'card' &&
        key !== 'cardalpha'
      ) {
        document.body.style.setProperty(`--${key}`, CONFIG[key])
      }
      if (key === 'card') {
        const hsl = new Color(CONFIG.card).hsl()
        document.body.style.setProperty(
          '--backdrop',
          `hsl(${hsl.color[0]} ${hsl.color[1]}% ${hsl.color[2]}% / ${CONFIG.cardalpha})`
        )
        document.body.style.setProperty(
          '--backup-border',
          `hsl(${hsl.color[0]} ${hsl.color[1]}% ${hsl.color[2]}% / ${Math.max(
            CONFIG.cardalpha,
            0.2
          )})`
        )
      }
    }
  }
  // Use an effect to add Cards
  React.useEffect(() => {
    // Create a controller and use it to add/remove cards
    controller.current = new GUI({ width: 320 })
    sceneFolder.current = controller.current.addFolder('Scene')
    cardsFolder.current = controller.current.addFolder('Cards')
    const generalFolder = cardsFolder.current.addFolder('General')
    generalFolder
      .add(CONFIG, 'border', 1, 5, 1)
      .name('Border (px)')
      .onChange(SYNC_STYLES)
    generalFolder
      .add(CONFIG, 'radius', 0, 20, 1)
      .name('Radius (px)')
      .onChange(SYNC_STYLES)
    generalFolder
      .add(CONFIG, 'saturation', 0, 100, 1)
      .name('Saturation')
      .onChange(SYNC_STYLES)
    generalFolder
      .add(CONFIG, 'lightness', 0, 100, 1)
      .name('Lightness')
      .onChange(SYNC_STYLES)
    generalFolder
      .add(CONFIG, 'size', 1, 250, 1)
      .name('Spotlight (px)')
      .onChange(SYNC_STYLES)
    generalFolder
      .addColor(CONFIG, 'card')
      .name('Backdrop')
      .onChange(SYNC_STYLES)
    generalFolder
      .add(CONFIG, 'cardalpha', 0, 1, 0.01)
      .name('Backdrop Alpha')
      .onChange(SYNC_STYLES)
    generalFolder
      .add(CONFIG, 'cardblur', 0, 20, 1)
      .name('Backdrop Blur (px)')
      .onChange(SYNC_STYLES)
    generalFolder
      .add(CONFIG, 'bg-spot-opacity', 0, 1, 0.01)
      .name('Backdrop Spot Alpha')
      .onChange(SYNC_STYLES)
    generalFolder
      .add(CONFIG, 'border-spot-opacity', 0, 1, 0.01)
      .name('Border Spot Alpha')
      .onChange(SYNC_STYLES)
    generalFolder
      .add(CONFIG, 'border-light-opacity', 0, 1, 0.01)
      .name('Border Light Alpha')
      .onChange(SYNC_STYLES)
    sceneFolder.current
      .addColor(CONFIG, 'body')
      .name('Background')
      .onChange(SYNC_STYLES)
    sceneFolder.current
      .add(CONFIG, 'icon', 0, 1, 0.01)
      .name('Icon Alpha')
      .onChange(SYNC_STYLES)
    sceneFolder.current
      .add(CONFIG, 'movement', 0, 200, 1)
      .name('Icon Movement (px)')
      .onChange(SYNC_STYLES)
    exploder.current = sceneFolder.current
      .add(CONFIG, 'explode')
      .name('Explode?')
      .onChange(explode)
    spreader.current = sceneFolder.current
      .add(CONFIG, 'spread')
      .name('Spread?')
      .onChange(spread)
    controller.current.add(CONFIG, 'addCard').name('Add Card')
    // Add some default cards
    addCard()
    SYNC_STYLES()
  }, [])

  return (
    <main>
      {cards.map((card, index) => {
        if (spreading && index > 0) return null

        return (
          <>
            <div className="wrapper">
              {exploding && index === 0 ? (
                <div
                  className="dummy"
                  style={{
                    '--base': card.base,
                    '--spread': card.spread,
                  }}
                >
                  <div className="dummy__backdrop">
                    <span>Background</span>
                  </div>
                  <div className="dummy__border">
                    <span>Border Mask</span>
                  </div>
                  <div className="dummy__glow">
                    <span>Shine Mask</span>
                  </div>
                </div>
              ) : null}
              <article
                className="card"
                data-glow
                style={{
                  '--base': card.base,
                  '--spread': card.spread,
                }}
              >
                {card.outer ? <div data-glow></div> : null}
                <div className="card__content">
                  <span>Pro</span>
                  <div>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="none"
                      dataSlot="icon"
                      className="w-6 h-6"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d={PATHS[index]}
                      />
                    </svg>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="none"
                      dataSlot="icon"
                      className="w-6 h-6"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d={PATHS[index]}
                      />
                    </svg>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="none"
                      dataSlot="icon"
                      className="w-6 h-6"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d={PATHS[index]}
                      />
                    </svg>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="none"
                      dataSlot="icon"
                      className="w-6 h-6"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d={PATHS[index]}
                      />
                    </svg>
                  </div>
                  <h2 dangerouslySetInnerHTML={{ __html: PHRASES[index] }} />
                </div>
                <a href="#">
                  {card.control ? <span data-glow></span> : null}
                  Follow
                </a>
              </article>
            </div>
            {spreading &&
              new Array(3).fill(0).map((_, index) => {
                return (
                  <div className="wrapper">
                    <span>{LABELS[index]}</span>
                    <article
                      className="card"
                      data-glow
                      style={{
                        '--base': card.base,
                        '--spread': card.spread,
                      }}
                    >
                      {card.outer ? <div data-glow></div> : null}
                      <div className="card__content">
                        <span>Pro</span>
                        <div>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                            strokeWidth={1.5}
                            stroke="none"
                            dataSlot="icon"
                            className="w-6 h-6"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d={PATHS[index + 1]}
                            />
                          </svg>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                            strokeWidth={1.5}
                            stroke="none"
                            dataSlot="icon"
                            className="w-6 h-6"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d={PATHS[index + 1]}
                            />
                          </svg>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                            strokeWidth={1.5}
                            stroke="none"
                            dataSlot="icon"
                            className="w-6 h-6"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d={PATHS[index + 1]}
                            />
                          </svg>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                            strokeWidth={1.5}
                            stroke="none"
                            dataSlot="icon"
                            className="w-6 h-6"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d={PATHS[index + 1]}
                            />
                          </svg>
                        </div>
                        <h2
                          dangerouslySetInnerHTML={{ __html: PHRASES[index + 1] }}
                        />
                      </div>
                      <a href="#">
                        {card.control ? <span data-glow></span> : null}
                        Follow
                      </a>
                    </article>
                  </div>
                )
              })}
          </>
        )
      })}
    </main>
  )
}

render(<App />, ROOT_NODE)