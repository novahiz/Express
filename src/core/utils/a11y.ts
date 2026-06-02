/**
 * Accessibility helpers for React Native screens.
 *
 * Usage:
 *   import { a11y } from '../../../core/utils/a11y';
 *
 *   <TouchableOpacity {...a11y.button('Retour', 'Retour à lécran précédent')}>
 *     <ChevronLeft />
 *   </TouchableOpacity>
 *
 *   <TextInput {...a11y.input('Email', 'Entrez votre adresse email')} />
 *
 *   <View {...a11y.list('Liste des commandes')}>
 *     ...
 *   </View>
 *
 *   <FlatList {...a11y.list('Services disponibles')} />
 */

export const a11y = {
  /** Accessible button */
  button(label: string, hint?: string) {
    return {
      accessibilityLabel: label,
      accessibilityRole: 'button' as const,
      ...(hint ? { accessibilityHint: hint } : {}),
    };
  },

  /** Accessible text input */
  input(label: string, hint?: string) {
    return {
      accessibilityLabel: label,
      ...(hint ? { accessibilityHint: hint } : {}),
    };
  },

  /** Accessible list container */
  list(label: string) {
    return {
      accessibilityLabel: label,
      accessibilityRole: 'list' as const,
    };
  },

  /** Accessible list item */
  listItem(label: string, index?: number, total?: number) {
    return {
      accessibilityLabel: label,
      ...(index != null && total != null
        ? { accessibilityHint: `Élément ${index + 1} sur ${total}` }
        : {}),
    };
  },

  /** Accessible header/title */
  header(label: string) {
    return {
      accessibilityLabel: label,
      accessibilityRole: 'header' as const,
    };
  },

  /** Accessible image */
  image(label: string) {
    return {
      accessibilityLabel: label,
      accessibilityRole: 'image' as const,
    };
  },

  /** Accessible link */
  link(label: string, hint?: string) {
    return {
      accessibilityLabel: label,
      accessibilityRole: 'link' as const,
      ...(hint ? { accessibilityHint: hint } : {}),
    };
  },

  /** Accessible checkbox/switch */
  toggle(label: string, checked: boolean, hint?: string) {
    return {
      accessibilityLabel: label,
      accessibilityRole: 'switch' as const,
      accessibilityState: { checked },
      ...(hint ? { accessibilityHint: hint } : {}),
    };
  },

  /** Accessible progress indicator */
  progress(label: string, value?: number, min = 0, max = 100) {
    return {
      accessibilityLabel: label,
      accessibilityRole: 'progressbar' as const,
      ...(value != null
        ? {
            accessibilityValue: {
              min,
              max,
              now: value,
              text: `${Math.round(((value - min) / (max - min)) * 100)}%`,
            },
          }
        : {}),
    };
  },

  /** Mark element as LiveRegion for dynamic content */
  liveRegion(polite = true) {
    return {
      accessibilityLiveRegion: polite ? ('polite' as const) : ('assertive' as const),
    };
  },
};
