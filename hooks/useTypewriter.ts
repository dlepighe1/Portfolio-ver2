import { useState, useEffect, useCallback, useRef } from 'react'

export function useTypewriter(words: string[], typingSpeed = 80, deletingSpeed = 50, pauseDuration = 2000) {
    const [displayText, setDisplayText] = useState<string>('')
    const [wordIndex, setWordIndex] = useState<number>(0)
    const [isDeleting, setIsDeleting] = useState<boolean>(false)
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

    const tick = useCallback(() => {
        const currentWord = words[wordIndex]

        if (!isDeleting) {
            const nextText = currentWord.substring(0, displayText.length + 1)
            setDisplayText(nextText)

            if (nextText === currentWord) {
                timeoutRef.current = setTimeout(() => setIsDeleting(true), pauseDuration)
                return
            }
            timeoutRef.current = setTimeout(tick, typingSpeed)
        } else {
            const nextText = currentWord.substring(0, displayText.length - 1)
            setDisplayText(nextText)

            if (nextText === '') {
                setIsDeleting(false)
                setWordIndex(prev => (prev + 1) % words.length)
                timeoutRef.current = setTimeout(tick, typingSpeed)
                return
            }
            timeoutRef.current = setTimeout(tick, deletingSpeed)
        }
    }, [displayText, isDeleting, wordIndex, words, typingSpeed, deletingSpeed, pauseDuration])

    useEffect(() => {
        timeoutRef.current = setTimeout(tick, typingSpeed)
        return () => {
            if (timeoutRef.current) clearTimeout(timeoutRef.current)
        }
    }, [tick, typingSpeed])

    return displayText
}
