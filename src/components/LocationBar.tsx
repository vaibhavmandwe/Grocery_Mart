import { MapPin, ChevronDown, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { useLocationStore } from '@/store/locationStore';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface LocationBarProps {
  onChangeLocation: () => void;
}

export default function LocationBar({ onChangeLocation }: LocationBarProps) {
  const { location } = useLocationStore();

  if (!location) {
    return (
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="px-4 pt-4"
      >
        <Alert className="border-amber-200 bg-amber-50/50">
          <AlertCircle className="h-4 w-4 text-amber-600" />
          <AlertDescription className="ml-2 text-sm text-amber-800">
            Location access needed.{' '}
            <button
              onClick={onChangeLocation}
              className="font-semibold underline hover:text-amber-900"
            >
              Tap to allow
            </button>
          </AlertDescription>
        </Alert>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="px-4 pt-4"
    >
      <Card className="bg-gradient-to-r from-primary/5 via-primary/3 to-background border-primary/10 shadow-sm">
        <button
          onClick={onChangeLocation}
          className="w-full p-3 flex items-center justify-between group hover:bg-primary/5 transition-colors rounded-xl"
        >
          <div className="flex items-center gap-3">
            {/* Animated Pin Icon */}
            <div className="relative">
              <MapPin className="w-5 h-5 text-primary" />
              <motion.span
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.7, 0.3, 0.7],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="absolute -top-1 -right-1 w-2 h-2 bg-primary rounded-full"
              />
            </div>

            {/* Location Text */}
            <div className="flex flex-col items-start">
              <span className="text-xs text-muted-foreground font-medium">
                Delivering to
              </span>
              <motion.div
                key={location.formattedAddress}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
                className="flex items-center gap-1"
              >
                <span className="text-sm font-bold text-foreground truncate max-w-[200px] sm:max-w-xs">
                  {location.area || location.city}
                </span>
                {location.pincode && (
                  <span className="text-xs text-muted-foreground font-medium">
                    {location.pincode}
                  </span>
                )}
              </motion.div>
            </div>
          </div>

          {/* Change Button */}
          <div className="flex items-center gap-1">
            <span className="text-xs font-semibold text-primary group-hover:text-primary/80 transition-colors">
              Change
            </span>
            <ChevronDown className="w-4 h-4 text-primary group-hover:translate-y-0.5 transition-transform" />
          </div>
        </button>
      </Card>
    </motion.div>
  );
}
