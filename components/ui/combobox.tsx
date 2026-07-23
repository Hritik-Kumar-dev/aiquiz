"use client"

import * as React from "react"
import { ChevronDownIcon, CheckIcon } from "lucide-react"

import { cn } from "@/lib/utils"

interface ComboboxOption {
  value: string
  label: string
  group?: string
}

interface ComboboxProps {
  value: string
  onValueChange: (value: string) => void
  options: readonly (string | ComboboxOption)[]
  placeholder?: string
  allowCustom?: boolean
  filterFn?: (option: string | ComboboxOption, query: string) => boolean
  className?: string
  id?: string
}

function normalizeOption(option: string | ComboboxOption): ComboboxOption {
  if (typeof option === "string") {
    return { value: option, label: option }
  }
  return option
}

function defaultFilterFn(
  option: string | ComboboxOption,
  query: string,
): boolean {
  const normalized = normalizeOption(option)
  if (!query.trim()) return true
  const lower = query.toLowerCase()
  return (
    normalized.label.toLowerCase().includes(lower) ||
    normalized.value.toLowerCase().includes(lower) ||
    lower
      .split(/\s+/)
      .some((word) => normalized.label.toLowerCase().includes(word))
  )
}

export function Combobox({
  value,
  onValueChange,
  options,
  placeholder = "Type or select...",
  allowCustom = true,
  filterFn = defaultFilterFn,
  className,
  id,
}: ComboboxProps) {
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState(value)
  const [highlightedIndex, setHighlightedIndex] = React.useState(-1)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const listRef = React.useRef<HTMLUListElement>(null)
  const containerRef = React.useRef<HTMLDivElement>(null)

  const normalizedOptions = React.useMemo(
    () => options.map(normalizeOption),
    [options],
  )

  const filteredOptions = React.useMemo(
    () => normalizedOptions.filter((opt) => filterFn(opt, query)),
    [normalizedOptions, filterFn, query],
  )

  const showCustomOption =
    allowCustom &&
    query.trim().length > 0 &&
    !normalizedOptions.some(
      (opt) => opt.label.toLowerCase() === query.toLowerCase().trim(),
    )

  const totalItems = filteredOptions.length + (showCustomOption ? 1 : 0)

  const close = React.useCallback(() => {
    setOpen(false)
    setHighlightedIndex(-1)
  }, [])

  React.useEffect(() => {
    if (highlightedIndex >= 0 && listRef.current) {
      const item = listRef.current.children[highlightedIndex] as HTMLElement
      item?.scrollIntoView({ block: "nearest" })
    }
  }, [highlightedIndex])

  React.useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        close()
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [close])

  function handleKeyDown(e: React.KeyboardEvent) {
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "Enter") {
        e.preventDefault()
        setOpen(true)
        setHighlightedIndex(-1)
      }
      return
    }

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault()
        setHighlightedIndex((prev) =>
          prev < totalItems - 1 ? prev + 1 : 0,
        )
        break
      case "ArrowUp":
        e.preventDefault()
        setHighlightedIndex((prev) =>
          prev > 0 ? prev - 1 : totalItems - 1,
        )
        break
      case "Enter":
        e.preventDefault()
        if (
          highlightedIndex >= 0 &&
          highlightedIndex < filteredOptions.length
        ) {
          const selected = filteredOptions[highlightedIndex]
          onValueChange(selected.label)
          setQuery(selected.label)
          setOpen(false)
          setHighlightedIndex(-1)
          inputRef.current?.blur()
        } else if (
          showCustomOption &&
          highlightedIndex === filteredOptions.length
        ) {
          const customValue = query.trim()
          onValueChange(customValue)
          setOpen(false)
          setHighlightedIndex(-1)
          inputRef.current?.blur()
        }
        break
      case "Escape":
        setQuery(value)
        close()
        inputRef.current?.blur()
        break
    }
  }

  function handleSelect(optionLabel: string) {
    onValueChange(optionLabel)
    setQuery(optionLabel)
    setOpen(false)
    setHighlightedIndex(-1)
    inputRef.current?.blur()
  }

  function handleCustomSelect() {
    const customValue = query.trim()
    if (customValue) {
      onValueChange(customValue)
      setOpen(false)
      setHighlightedIndex(-1)
      inputRef.current?.blur()
    }
  }

  const groups = React.useMemo(() => {
    const map = new Map<string, ComboboxOption[]>()
    filteredOptions.forEach((opt) => {
      const group = opt.group ?? ""
      if (!map.has(group)) map.set(group, [])
      map.get(group)!.push(opt)
    })
    return map
  }, [filteredOptions])

  const hasGroups = filteredOptions.some((opt) => opt.group)

  function renderOption(opt: ComboboxOption, globalIndex: number) {
    const isSelected = value.toLowerCase() === opt.label.toLowerCase()
    const isHighlighted = highlightedIndex === globalIndex
    return (
      <li
        key={opt.value}
        role="option"
        aria-selected={isSelected}
        className={cn(
          "flex cursor-pointer items-center gap-2 px-3 py-2 text-sm transition-colors",
          isHighlighted && "bg-accent text-accent-foreground",
          isSelected && "font-medium",
        )}
        onClick={() => handleSelect(opt.label)}
        onMouseEnter={() => setHighlightedIndex(globalIndex)}
      >
        <span className="flex-1">{opt.label}</span>
        {isSelected && <CheckIcon className="size-4 shrink-0" />}
      </li>
    )
  }

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <div
        className={cn(
          "flex h-12 w-full items-center border border-input bg-card px-4 text-sm transition-colors",
          "focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50",
          open && "border-ring ring-3 ring-ring/50",
        )}
      >
        <input
          ref={inputRef}
          id={id}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setOpen(true)
            setHighlightedIndex(-1)
          }}
          onFocus={() => {
            setOpen(true)
            setHighlightedIndex(-1)
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="h-full flex-1 bg-transparent outline-none placeholder:text-muted-foreground"
          autoComplete="off"
          role="combobox"
          aria-expanded={open}
          aria-autocomplete="list"
          aria-controls="combobox-listbox"
        />
        <button
          type="button"
          onClick={() => {
            if (open) {
              close()
            } else {
              setOpen(true)
              setHighlightedIndex(-1)
              inputRef.current?.focus()
            }
          }}
          className="ml-2 flex shrink-0 items-center justify-center text-muted-foreground"
          tabIndex={-1}
        >
          <ChevronDownIcon
            className={cn(
              "size-4 transition-transform duration-200",
              open && "rotate-180",
            )}
          />
        </button>
      </div>

      {open && totalItems > 0 && (
        <ul
          ref={listRef}
          id="combobox-listbox"
          role="listbox"
          className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-lg border border-border bg-popover py-1 shadow-md animate-in fade-in-0 zoom-in-95"
        >
          {hasGroups
            ? Array.from(groups.entries()).map(([group, items]) => (
                <React.Fragment key={group}>
                  {group && (
                    <li className="px-3 py-1.5 text-xs font-medium text-muted-foreground">
                      {group}
                    </li>
                  )}
                  {items.map((opt) =>
                    renderOption(opt, filteredOptions.indexOf(opt)),
                  )}
                </React.Fragment>
              ))
            : filteredOptions.map((opt) =>
                renderOption(opt, filteredOptions.indexOf(opt)),
              )}
          {showCustomOption && (
            <li
              role="option"
              aria-selected={false}
              className={cn(
                "flex cursor-pointer items-center gap-2 border-t border-border px-3 py-2 text-sm transition-colors",
                highlightedIndex === filteredOptions.length &&
                  "bg-accent text-accent-foreground",
              )}
              onClick={handleCustomSelect}
              onMouseEnter={() =>
                setHighlightedIndex(filteredOptions.length)
              }
            >
              <span className="flex-1 text-muted-foreground">
                Use &quot;{query.trim()}&quot;
              </span>
            </li>
          )}
        </ul>
      )}
    </div>
  )
}
